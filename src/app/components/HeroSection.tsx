import { respingarNoClique } from '../efeitos/tinta';
import { Torno } from '../efeitos/Torno';
import { ArrowDown } from 'lucide-react';
import { useLoja } from '../dados/LojaContext';
import { generalWhatsAppLink } from '../data/catalog';
import { Faixa, Palavras } from '../efeitos/efeitos';
import { Marcado } from './Marcado';

export function HeroSection() {
  const { dados } = useLoja();
  const v = dados.vitrine;
  const [principal, secundaria] = v.imagens;
  return (
    <section id="inicio" className="border-b border-[var(--linha)]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_1fr] lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <p className="section-kicker surgir">{v.chamada}</p>
          <Marcado rotulo="Sua frase aqui" className="marcado-respiro mt-4">
            <h1 className="text-balance text-[40px] font-medium leading-[1.05] tracking-[-.03em] text-[var(--texto)] sm:text-[56px] lg:text-[64px]"><Palavras texto={v.titulo} /></h1>
          </Marcado>
          <p style={{ '--atraso': '550ms' } as React.CSSProperties} className="surgir mt-6 max-w-[36rem] text-lg leading-[1.6] text-[var(--texto-2)]">{v.texto}</p>
          <div style={{ '--atraso': '750ms' } as React.CSSProperties} className="surgir mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#catalogo" onClick={(e) => respingarNoClique(e, '#fff', 80)} className="primary-action brilho apertar">Ver as peças <ArrowDown aria-hidden="true" className="size-4" strokeWidth={1.5} /></a>
            <a href={generalWhatsAppLink(dados)} target="_blank" rel="noreferrer" onClick={(e) => respingarNoClique(e, 'var(--cor-marca)', 80)} className="secondary-action apertar">Conversar pelo WhatsApp</a>
          </div>
        </div>
        <Marcado rotulo="Suas fotos aqui" posicao="dentro" className="block w-full">
          <div className="relative grid grid-cols-[1.15fr_.85fr] gap-3 sm:gap-4" aria-label={`Seleção do catálogo de ${dados.loja.negocio}`}>
            <img src={principal.src} alt={principal.alt} style={{ '--atraso': '150ms' } as React.CSSProperties} className="pincelada aspect-[4/5] w-full rounded-2xl object-cover" width="960" height="960" />
            <Torno texto={`${v.destaque.titulo} · ${dados.loja.negocio} · ${v.destaque.titulo} · ${dados.loja.negocio} · `} className="-left-6 top-8 hidden sm:grid" />
            <div className="grid content-end gap-3 sm:gap-4">
              <img src={secundaria.src} alt={secundaria.alt} style={{ '--atraso': '350ms' } as React.CSSProperties} className="pincelada aspect-square w-full rounded-2xl object-cover" width="960" height="960" />
              <div style={{ '--atraso': '900ms' } as React.CSSProperties} className="surgir rounded-2xl border border-[var(--linha)] bg-[var(--superficie)] p-5">
                <p className="flex items-center gap-2 text-sm text-[var(--texto-2)]"><span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--cor-marca)]" />{v.destaque.titulo}</p>
                <p className="mt-2 text-lg font-medium leading-snug text-[var(--texto)]">{v.destaque.texto}</p>
              </div>
            </div>
          </div>
        </Marcado>
      </div>
      <Faixa
        className="border-t border-[var(--linha)] py-5"
        itens={dados.produtos.map((p) => (
          <>
            <span className="text-lg font-medium text-[var(--texto)]">{p.name}</span>
            <span className="ml-3 text-sm text-[var(--texto-3)]">{p.category}</span>
            <span aria-hidden="true" className="mx-8 size-1.5 rounded-full bg-[var(--cor-marca)]" />
          </>
        ))}
      />
    </section>
  );
}
