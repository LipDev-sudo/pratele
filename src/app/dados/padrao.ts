// Catálogo inicial de cada implantação, montado a partir de src/loja.ts. Depois
// que a loja salva pelo painel, o site passa a usar o que está no servidor.
import { loja } from '../../loja';
import type { DadosLoja } from './tipos';

const escurecer = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => Math.round(((n >> s) & 255) * 0.78).toString(16).padStart(2, '0');
  return `#${c(16)}${c(8)}${c(0)}`;
};

export const dadosIniciais: DadosLoja = {
  versao: 1,
  loja: { negocio: loja.negocio, ...(loja.logo ? { logo: loja.logo } : {}), whatsapp: loja.whatsapp, cor: loja.cor.toLowerCase(), corEscura: escurecer(loja.cor) },
  vitrine: {
    chamada: loja.hero.chamada,
    titulo: loja.hero.titulo,
    texto: loja.hero.texto,
    imagens: [{ ...loja.hero.imagens[0] }, { ...loja.hero.imagens[1] }],
    destaque: { ...loja.hero.destaque },
  },
  catalogo: { titulo: loja.catalogo.titulo, texto: loja.catalogo.texto, rotuloAtributo: loja.catalogo.rotuloAtributo, rotuloPrazo: loja.catalogo.rotuloPrazo },
  mensagens: { ...loja.mensagens },
  produtos: loja.produtos.map((p) => ({ ...p })),
};

export { escurecer };
