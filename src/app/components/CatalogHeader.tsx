import { MessageCircle, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Indicador } from '../efeitos/Indicador';
import { generalWhatsAppLink } from '../data/catalog';
import { useLoja } from '../dados/LojaContext';
import { BrandMark } from './BrandMark';

interface CatalogHeaderProps { query: string; onQueryChange: (value: string) => void }

const campo = 'h-10 w-full rounded-lg border border-[var(--linha-forte)] bg-[var(--superficie)] pl-10 pr-4 text-[var(--texto)] placeholder:text-[var(--texto-3)] outline-none transition-colors focus:border-[var(--texto-2)]';

/** Seção que está no meio da tela: o link dela no menu fica marcado. */
function useSecaoAtual(ids: string[]) {
  const [atual, setAtual] = useState('');
  const chave = ids.join(',');
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setAtual(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    chave.split(',').forEach((id) => {
      const el = document.getElementById(id);
      if (el) observador.observe(el);
    });
    return () => observador.disconnect();
  }, [chave]);
  return atual;
}

export function CatalogHeader({ query, onQueryChange }: CatalogHeaderProps) {
  const { dados } = useLoja();
  const secao = useSecaoAtual(['inicio', 'catalogo', 'como-funciona']);
  return (
    <header className="cabecalho-rola sticky top-0 z-50 border-b border-[var(--linha)] bg-[var(--fundo)]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <a href="#inicio" className="foco inline-flex min-h-11 shrink-0 items-center rounded-md"><BrandMark marcar /></a>
        <label className="relative ml-auto hidden w-full max-w-xs md:block">
          <span className="sr-only">Buscar no catálogo</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--texto-3)]" strokeWidth={1.5} />
          <input type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Buscar" className={`${campo} text-sm`} />
        </label>
        <nav aria-label="Navegação principal" className="relative hidden items-center gap-6 lg:flex">
          {/* Traço sob o link da seção que está na tela, deslizando entre eles. */}
          <Indicador alvo='[aria-current="true"]' className="after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:bg-[var(--texto)]" />
          <a href="#catalogo" aria-current={secao === 'catalogo' ? 'true' : undefined} className="nav-link aria-[current]:text-[var(--texto)]">Peças</a>
          <a href="#como-funciona" aria-current={secao === 'como-funciona' ? 'true' : undefined} className="nav-link aria-[current]:text-[var(--texto)]">Como funciona</a>
        </nav>
        <a href={generalWhatsAppLink(dados)} target="_blank" rel="noreferrer" className="foco ml-auto inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-[var(--texto)] px-4 text-sm font-medium text-[var(--fundo)] transition-colors hover:bg-white md:ml-0">
          <MessageCircle aria-hidden="true" className="size-4" strokeWidth={1.5} />
          <span className="hidden sm:inline">Conversar</span>
          <span className="sr-only sm:hidden">Conversar pelo WhatsApp</span>
        </a>
      </div>
      <div className="border-t border-[var(--linha)] px-4 py-3 md:hidden">
        <label className="relative mx-auto block max-w-7xl">
          <span className="sr-only">Buscar no catálogo</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--texto-3)]" strokeWidth={1.5} />
          <input type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Buscar" className={`${campo} h-11 text-base`} />
        </label>
      </div>
    </header>
  );
}
