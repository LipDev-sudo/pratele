import * as THREE from 'three';
import { acelerar, desacelerar, entre, montarBase, suave } from './montagem';

/**
 * Abertura do catálogo: as fotos reais dos produtos giram num carrossel 3D sobre um pedestal
 * com anel na cor da loja, desaceleram até parar com uma peça de frente e a câmera mergulha nela.
 */
export default function cenaVitrine(canvas: HTMLCanvasElement, opcoes: { cor: string; fotos: string[] }, progresso: (p: number) => void) {
  const base = montarBase(canvas, '#0a0b0d', { progresso, brilho: { forca: 0.65, limiar: 1, raio: 0.35 } });
  const { cena, camera } = base;
  cena.fog = new THREE.Fog('#0a0b0d', 9, 26);

  const fotos = opcoes.fotos.length ? opcoes.fotos : ['/'];
  const n = Math.max(8, fotos.length);
  const raio = Math.max(3.4, n * 0.5);
  const anel = new THREE.Group();
  cena.add(anel);

  const carregador = new THREE.TextureLoader(base.gerente); // fotos contam no progresso real
  carregador.setCrossOrigin('anonymous');
  const moldura = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.5, metalness: 0.3 });
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2;
    const peca = new THREE.Group();
    const textura = carregador.load(fotos[i % fotos.length]);
    textura.colorSpace = THREE.SRGBColorSpace;
    const foto = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: textura }) /* com mapeamento de tons: fundo branco não estoura no brilho */);
    foto.position.z = 0.03;
    // A foto também no verso, para o carrossel não mostrar quadrados pretos quando a peça está de costas.
    const verso = foto.clone();
    verso.position.z = -0.03;
    verso.rotation.y = Math.PI;
    const fundo = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.86, 0.05), moldura);
    peca.add(fundo, foto, verso);
    peca.position.set(Math.sin(ang) * raio, 0.25, Math.cos(ang) * raio);
    peca.rotation.y = ang;
    anel.add(peca);
  }

  // Pedestal escuro com um anel de luz na cor da loja e um brilho no chão.
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(raio + 0.6, raio + 0.9, 0.3, 96), new THREE.MeshStandardMaterial({ color: '#15171b', roughness: 0.35, metalness: 0.5 }));
  pedestal.position.y = -1.05;
  const luzAnel = new THREE.Mesh(new THREE.TorusGeometry(raio + 0.62, 0.025, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(opcoes.cor).multiplyScalar(12), toneMapped: false }) /* neon: só o anel passa do limiar (fotos chegam no máximo a 1) */);
  luzAnel.rotation.x = Math.PI / 2;
  luzAnel.position.y = -0.9;
  const tela = document.createElement('canvas');
  tela.width = tela.height = 256;
  const ctx = tela.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, opcoes.cor);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry((raio + 3) * 2, (raio + 3) * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tela), transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
  brilho.rotation.x = -Math.PI / 2;
  brilho.position.y = -1.22;
  cena.add(pedestal, luzAnel, brilho);

  const spot = new THREE.SpotLight('#ffffff', 60, 30, 0.6, 0.6, 1.2);
  spot.position.set(0, 9, 4);
  cena.add(spot, spot.target, new THREE.AmbientLight('#ffffff', 0.35));

  // Poeira de luz subindo devagar.
  const qtd = base.qualidade === "alta" ? 260 : 110;
  const pos = new Float32Array(qtd * 3);
  for (let i = 0; i < qtd; i++) pos.set([(Math.random() - 0.5) * 18, Math.random() * 7 - 1, (Math.random() - 0.5) * 18], i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  // Partícula redonda e suave (sem a textura, o WebGL desenha quadrados).
  const bolinha = document.createElement('canvas');
  bolinha.width = bolinha.height = 64;
  const bc = bolinha.getContext('2d')!;
  const bg = bc.createRadialGradient(32, 32, 0, 32, 32, 32);
  bg.addColorStop(0, 'rgba(255,255,255,1)');
  bg.addColorStop(1, 'rgba(255,255,255,0)');
  bc.fillStyle = bg;
  bc.fillRect(0, 0, 64, 64);
  const poeira = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, map: new THREE.CanvasTexture(bolinha), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  cena.add(poeira);

  const frente = new THREE.Vector3();
  base.comecar((t) => {
    // Gira duas voltas e desacelera até parar com a primeira peça de frente (0–3,3 s).
    anel.rotation.y = -Math.PI * 4 * (1 - desacelerar(entre(t, 0, 3.3)));
    poeira.rotation.y = t * 0.05;

    // Câmera desce do alto em arco (0–3,3 s) e depois mergulha na peça da frente (3,3–4,3 s).
    const desce = suave(entre(t, 0, 3.3));
    const mergulho = acelerar(entre(t, 3.3, 4.3));
    const orbita = (1 - desce) * 0.9;
    const dist = raio + 6.5 - desce * 1.6 - mergulho * (6.5 - 1.6 - 1.05);
    camera.position.set(Math.sin(orbita) * dist, 5 - desce * 4.55 - mergulho * 0.2, Math.cos(orbita) * dist);
    frente.set(0, 0.25 - (1 - desce) * 1.2, raio * (0.3 + mergulho * 0.7));
    camera.lookAt(frente);
  });
  return { pronto: base.preparar(), iniciar: base.iniciar, parar: base.parar };
}
