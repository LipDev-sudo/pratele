// Regras sem dependência de navegador: usadas pelo site, pelo painel e pelas
// funções do Cloudflare (functions/api). Testes em tests/unit.
import type { DadosLoja, ProdutoLoja, Situacao } from './tipos.ts';

export const SITUACOES: { id: Situacao; rotulo: string }[] = [
  { id: 'disponivel', rotulo: 'Disponível' },
  { id: 'encomenda', rotulo: 'Sob encomenda' },
  { id: 'esgotado', rotulo: 'Esgotado' },
];

export const situacaoDe = (p: ProdutoLoja): Situacao => p.situacao ?? 'disponivel';

export function novoId(texto: string, existentes: string[]) {
  const base =
    texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'produto';
  let id = base;
  for (let n = 2; existentes.includes(id); n++) id = `${base}-${n}`;
  return id;
}

type Resultado = { ok: true; dados: DadosLoja } | { ok: false; erro: string };
class Invalido extends Error {}

const objeto = (v: unknown, onde: string): Record<string, unknown> => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new Invalido(`${onde}: formato inválido`);
  return v as Record<string, unknown>;
};
const texto = (v: unknown, onde: string, max: number, obrigatorio = false) => {
  if (typeof v !== 'string') throw new Invalido(`${onde}: precisa ser texto`);
  const t = v.trim();
  if (obrigatorio && !t) throw new Invalido(`${onde}: não pode ficar vazio`);
  if (t.length > max) throw new Invalido(`${onde}: até ${max} caracteres`);
  return t;
};
const numero = (v: unknown, onde: string) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1_000_000) throw new Invalido(`${onde}: valor inválido`);
  return Math.round(v * 100) / 100;
};

let aceitarDataUrl = false;
const imagem = (v: unknown, onde: string) => {
  // Na demonstração a foto fica no navegador (data:); o servidor só aceita links.
  if (aceitarDataUrl && typeof v === 'string' && v.startsWith('data:image/')) {
    if (v.length > 400_000) throw new Invalido(`${onde}: foto grande demais`);
    return v;
  }
  const t = texto(v, onde, 2000);
  if (t && !/^(https:\/\/|\/)/.test(t)) throw new Invalido(`${onde}: imagem inválida`);
  return t;
};
const ID = /^[a-z0-9][a-z0-9-]{0,59}$/;
const COR = /^#[0-9a-fA-F]{6}$/;

/** `fotosNoNavegador`: aceita fotos data: (só na demonstração, nunca no servidor). */
export function validarDados(entrada: unknown, { fotosNoNavegador = false } = {}): Resultado {
  aceitarDataUrl = fotosNoNavegador;
  try {
    const d = objeto(entrada, 'Catálogo');
    if (d.versao !== 1) throw new Invalido('Versão dos dados desconhecida');

    const l = objeto(d.loja, 'Loja');
    const cor = texto(l.cor, 'Cor', 7);
    const corEscura = texto(l.corEscura, 'Cor escura', 7);
    if (!COR.test(cor) || !COR.test(corEscura)) throw new Invalido('Cor: use o formato #RRGGBB');
    const whatsapp = texto(l.whatsapp, 'WhatsApp', 15);
    if (whatsapp && !/^\d{10,15}$/.test(whatsapp)) throw new Invalido('WhatsApp: só números, com 55 e DDD');
    const logo = l.logo === undefined || l.logo === '' ? undefined : imagem(l.logo, 'Logo');

    const v = objeto(d.vitrine, 'Vitrine');
    const imgs = Array.isArray(v.imagens) && v.imagens.length === 2 ? v.imagens : null;
    if (!imgs) throw new Invalido('Vitrine: precisa de duas imagens');
    const imagemVitrine = (x: unknown, n: number) => {
      const o = objeto(x, `Vitrine: imagem ${n}`);
      return { src: imagem(o.src, `Vitrine: imagem ${n}`), alt: texto(o.alt, `Vitrine: descrição da imagem ${n}`, 120) };
    };
    const dest = objeto(v.destaque, 'Vitrine: destaque');

    const c = objeto(d.catalogo, 'Catálogo');
    const m = objeto(d.mensagens, 'Mensagens');

    if (!Array.isArray(d.produtos)) throw new Invalido('Produtos: precisa ser uma lista');
    if (d.produtos.length > 500) throw new Invalido('Produtos: no máximo 500');
    const ids = new Set<string>();
    const produtos = d.produtos.map((p, n) => {
      const o = objeto(p, `Produto ${n + 1}`);
      const nome = texto(o.name, `Produto ${n + 1}`, 80, true);
      const id = texto(o.id, nome, 60);
      if (!ID.test(id) || ids.has(id)) throw new Invalido(`${nome}: identificador inválido ou repetido`);
      ids.add(id);
      const situacao = o.situacao === undefined ? 'disponivel' : o.situacao;
      if (!SITUACOES.some((s) => s.id === situacao)) throw new Invalido(`${nome}: situação desconhecida`);
      return {
        id,
        name: nome,
        description: texto(o.description, `${nome}: descrição`, 400),
        price: numero(o.price, `${nome}: preço`),
        image: imagem(o.image, `${nome}: foto`),
        category: texto(o.category, `${nome}: categoria`, 40, true),
        material: texto(o.material, `${nome}: ${'atributo'}`, 80),
        leadTime: texto(o.leadTime, `${nome}: prazo`, 60),
        ...(situacao !== 'disponivel' ? { situacao: situacao as Situacao } : {}),
      };
    });

    return {
      ok: true,
      dados: {
        versao: 1,
        loja: { negocio: texto(l.negocio, 'Nome da loja', 80, true), ...(logo ? { logo } : {}), whatsapp, cor, corEscura },
        vitrine: {
          chamada: texto(v.chamada, 'Vitrine: chamada', 100),
          titulo: texto(v.titulo, 'Vitrine: título', 120, true),
          texto: texto(v.texto, 'Vitrine: texto', 400),
          imagens: [imagemVitrine(imgs[0], 1), imagemVitrine(imgs[1], 2)],
          destaque: { titulo: texto(dest.titulo, 'Destaque: título', 60), texto: texto(dest.texto, 'Destaque: texto', 120) },
        },
        catalogo: {
          titulo: texto(c.titulo, 'Catálogo: título', 100, true),
          texto: texto(c.texto, 'Catálogo: texto', 300),
          rotuloAtributo: texto(c.rotuloAtributo, 'Rótulo do atributo', 30, true),
          rotuloPrazo: texto(c.rotuloPrazo, 'Rótulo do prazo', 30, true),
        },
        mensagens: { geral: texto(m.geral, 'Mensagem geral', 500, true), produto: texto(m.produto, 'Mensagem do produto', 500, true) },
        produtos,
      },
    };
  } catch (e) {
    if (e instanceof Invalido) return { ok: false, erro: e.message };
    throw e;
  }
}
