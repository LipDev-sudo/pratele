import { MessageCircle, SearchX } from 'lucide-react';
import { Indicador } from '../efeitos/Indicador';
import { useState } from 'react';
import { categoriasDe, filterProducts, formatPrice, generateWhatsAppLink } from '../data/catalog';
import { useLoja } from '../dados/LojaContext';
import { situacaoDe } from '../dados/regras';
import { Marcado } from './Marcado';

interface ProductCatalogProps { query: string; onQueryChange: (value: string) => void }

export function ProductCatalog({ query, onQueryChange }: ProductCatalogProps) {
  const { dados } = useLoja();
  const products = dados.produtos;
  const categories = categoriasDe(products);
  const loja = { negocio: dados.loja.negocio, catalogo: { ...dados.catalogo, singular: 'peça encontrada', plural: 'peças encontradas' } };
  const [activeCategory, setActiveCategory] = useState('Todos');
  const filteredProducts = filterProducts(products, query, activeCategory);
  return (
    <section className="py-16 md:py-24" id="catalogo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 border-b border-[var(--linha)] pb-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="section-kicker">{loja.negocio}</p>
            <h2 className="section-title">{loja.catalogo.titulo}</h2>
            <p className="mt-3 max-w-2xl text-[var(--texto-2)]">{loja.catalogo.texto}</p>
          </div>
          <p aria-live="polite" className="preco text-sm text-[var(--texto-3)]">{filteredProducts.length} {filteredProducts.length === 1 ? loja.catalogo.singular : loja.catalogo.plural}</p>
        </div>
        <div className="filtros relative isolate my-8 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por categoria">
          {/* Fundo da categoria escolhida, deslizando entre elas. */}
          <Indicador alvo='[aria-pressed="true"]' className="-z-10 rounded-lg bg-[var(--texto)]" />
          {categories.map((category) => {
            const selected = activeCategory === category;
            return <button key={category} type="button" aria-pressed={selected} onClick={() => setActiveCategory(category)} className={`filter-pill ${selected ? 'filter-pill-active' : ''}`}>{category}</button>;
          })}
        </div>
        {filteredProducts.length > 0 ? (
          <Marcado rotulo="Seus produtos e preços aqui" className="block">
            <div key={activeCategory} className="lista-troca grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <article key={product.id} className="peca flex min-w-0 flex-col">
                  <div className="relative overflow-hidden rounded-2xl border border-[var(--linha)] bg-[var(--superficie)]">
                    <img src={product.image} alt={product.name} width="960" height="960" loading="lazy" data-carregando=""
                      onLoad={(e) => e.currentTarget.removeAttribute('data-carregando')} onError={(e) => e.currentTarget.removeAttribute('data-carregando')}
                      className={`peca-foto aspect-square w-full object-cover ${situacaoDe(product) === 'esgotado' ? 'opacity-50' : ''}`} />
                    {situacaoDe(product) !== 'disponivel' ? (
                      <span className="absolute left-3 top-3 rounded-full border border-[var(--linha-forte)] bg-[var(--fundo)]/90 px-3 py-1 text-xs font-medium text-[var(--texto)]">
                        {situacaoDe(product) === 'esgotado' ? 'Esgotado' : 'Sob encomenda'}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col pt-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-[var(--texto-3)]">{product.category}</p>
                        <h3 className="mt-1 text-lg font-medium text-[var(--texto)]">{product.name}</h3>
                      </div>
                      <p className="shrink-0 text-right text-xs text-[var(--texto-3)]">a partir de<strong className="preco mt-1 block text-base font-medium text-[var(--texto)]">{formatPrice(product.price)}</strong></p>
                    </div>
                    <p className="mt-3 min-h-12 text-sm leading-6 text-[var(--texto-2)]">{product.description}</p>
                    <dl className="mb-4 mt-4 grid grid-cols-2 gap-4 border-y border-[var(--linha)] py-3 text-sm">
                      <div><dt className="text-xs text-[var(--texto-3)]">{loja.catalogo.rotuloAtributo}</dt><dd className="mt-1 text-[var(--texto-2)]">{product.material}</dd></div>
                      <div><dt className="text-xs text-[var(--texto-3)]">{loja.catalogo.rotuloPrazo}</dt><dd className="mt-1 text-[var(--texto-2)]">{product.leadTime}</dd></div>
                    </dl>
                    <a href={generateWhatsAppLink(product, dados)} target="_blank" rel="noreferrer" className="apertar foco mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--linha-forte)] bg-[var(--elevado)] px-4 text-sm font-medium text-[var(--texto)] transition-colors hover:bg-[#262a31]">
                      <MessageCircle aria-hidden="true" className="size-4 text-[var(--texto-2)]" strokeWidth={1.5} />{situacaoDe(product) === 'esgotado' ? 'Avise-me quando voltar' : situacaoDe(product) === 'encomenda' ? 'Encomendar esta peça' : 'Consultar esta peça'}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </Marcado>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--linha-forte)] bg-[var(--superficie)] px-6 py-16 text-center">
            <SearchX aria-hidden="true" className="mx-auto size-6 text-[var(--texto-3)]" strokeWidth={1.5} />
            <h3 className="mt-4 text-lg font-medium">Nenhuma peça encontrada</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--texto-2)]">Tente outro termo ou volte para todas as peças.</p>
            <button type="button" onClick={() => { setActiveCategory('Todos'); onQueryChange(''); }} className="foco mt-6 rounded-md text-sm font-medium text-[var(--texto)] underline underline-offset-4">Mostrar todas as peças</button>
          </div>
        )}
      </div>
    </section>
  );
}
