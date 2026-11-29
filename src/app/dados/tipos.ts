// Tudo o que a loja altera pelo painel (/admin). Selo, SEO e rodapé de
// demonstração continuam em src/loja.ts.

export type Situacao = 'disponivel' | 'encomenda' | 'esgotado';

export interface ProdutoLoja {
  id: string;
  name: string;
  description: string;
  /** Preço inicial em reais. */
  price: number;
  image: string;
  category: string;
  /** Atributo principal (o rótulo é configurável: Material, Tamanho, Sabor...). */
  material: string;
  leadTime: string;
  /** Sem valor = disponível. */
  situacao?: Situacao;
}

export interface Imagem { src: string; alt: string }

export interface DadosLoja {
  versao: 1;
  loja: { negocio: string; logo?: string; whatsapp: string; cor: string; corEscura: string };
  vitrine: {
    chamada: string;
    titulo: string;
    texto: string;
    imagens: [Imagem, Imagem];
    destaque: { titulo: string; texto: string };
  };
  catalogo: { titulo: string; texto: string; rotuloAtributo: string; rotuloPrazo: string };
  mensagens: { geral: string; produto: string };
  produtos: ProdutoLoja[];
}
