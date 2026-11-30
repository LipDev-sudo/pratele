import { useEffect, useState } from 'react';
import { deveAbrir } from './abertura';
import './abertura.css';

/** Abertura do catálogo: o torno gira, o vaso sobe sendo moldado, ganha o esmalte da loja e uma pincelada revela a página. */
export function Abertura({ nome, chamada, logo }: { nome: string; chamada: string; logo?: string }) {
  const [fase, setFase] = useState<'off' | 'on' | 'saindo'>(() => (deveAbrir() ? 'on' : 'off'));
  useEffect(() => {
    if (fase !== 'on') return;
    const sair = window.setTimeout(() => setFase('saindo'), 4100);
    const pular = () => setFase('saindo');
    window.addEventListener('keydown', pular, { once: true });
    return () => { window.clearTimeout(sair); window.removeEventListener('keydown', pular); };
  }, [fase]);
  useEffect(() => {
    if (fase !== 'saindo') return;
    const fim = window.setTimeout(() => setFase('off'), 900);
    return () => window.clearTimeout(fim);
  }, [fase]);
  if (fase === 'off') return null;

  const vaso = 'M78 150 C 62 132, 60 106, 76 92 C 84 85, 86 76, 82 66 L 118 66 C 114 76, 116 85, 124 92 C 140 106, 138 132, 122 150 Z';
  return (
    <div className={`abertura abertura-torno ${fase === 'saindo' ? 'saindo' : ''}`} aria-hidden="true" onClick={() => setFase('saindo')}>
      <div className="abertura-centro">
        <svg viewBox="0 0 200 190" className="torno-desenho">
          <defs>
            <clipPath id="ab-subida"><rect className="subida" x="40" y="60" width="120" height="92" /></clipPath>
            <clipPath id="ab-esmalte"><rect className="esmalte-nivel" x="40" y="60" width="120" height="92" /></clipPath>
          </defs>
          <ellipse className="mesa" cx="100" cy="158" rx="70" ry="14" />
          <ellipse className="mesa-giro" cx="100" cy="158" rx="54" ry="10" />
          <g clipPath="url(#ab-subida)">
            <path className="barro" d={vaso} />
            <g clipPath="url(#ab-esmalte)"><path className="esmalte" d={vaso} /></g>
            <path className="riscos" d="M70 120 Q100 126 130 120 M68 108 Q100 114 132 108 M74 96 Q100 101 126 96" />
          </g>
          <path className="contorno" d={vaso} />
        </svg>
        {logo ? <img src={logo} alt="" className="abertura-logo" /> : null}
        <p className="abertura-chamada">{chamada}</p>
        <p className="abertura-nome">
          {nome.split('').map((l, i) => <span key={i} style={{ animationDelay: `${2.2 + i * 0.05}s` }}>{l === ' ' ? ' ' : l}</span>)}
        </p>
      </div>
    </div>
  );
}
