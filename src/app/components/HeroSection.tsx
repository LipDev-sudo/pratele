import { ArrowDown } from 'lucide-react';
import { useLoja } from '../dados/LojaContext';
import { generalWhatsAppLink } from '../data/catalog';
import { Marcado } from './Marcado';

export function HeroSection() {
  const { dados } = useLoja();
  const v = dados.vitrine;
  const [principal, secundaria] = v.imagens;
  return (
    <section id="inicio" className="border-b border-[var(--linha)]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_1fr] lg:px-8 lg:py-24">
        <div className="surgir max-w-xl">
          <p className="section-kicker">{v.chamada}</p>
          <Marcado rotulo="Sua frase aqui" className="marcado-respiro mt-4">
            <h1 className="titulo-cartaz text-balance text-[44px] leading-[1] text-[var(--texto)] sm:text-[64px] lg:text-[76px]">{v.titulo}</h1>
          </Marcado>
          <p className="mt-6 max-w-[36rem] text-lg leading-[1.6] text-[var(--texto-2)]">{v.texto}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#catalogo" className="primary-action apertar">Ver as peças <ArrowDown aria-hidden="true" className="size-4" strokeWidth={1.5} /></a>
            <a href={generalWhatsAppLink(dados)} target="_blank" rel="noreferrer" className="secondary-action apertar">Conversar pelo WhatsApp</a>
          </div>
        </div>
        <Marcado rotulo="Suas fotos aqui" posicao="dentro" className="block w-full">
          {/* Colagem: as fotos da vitrine como polaroides coladas na página, e o destaque como etiqueta. */}
          <div className="colagem relative mx-auto aspect-[1/1] w-full max-w-[560px]" aria-label={`Seleção do catálogo de ${dados.loja.negocio}`}>
            <figure className="hero-foto polaroide absolute left-[2%] top-[4%] m-0 w-[60%] -rotate-[4deg]">
              <img src={principal.src} alt={principal.alt} className="aspect-[4/5] w-full object-cover" width="960" height="960" />
            </figure>
            <figure className="hero-foto hero-foto-2 polaroide absolute right-[2%] top-[18%] m-0 w-[46%] rotate-[5deg]">
              <img src={secundaria.src} alt={secundaria.alt} className="aspect-square w-full object-cover" width="960" height="960" />
            </figure>
            <div className="hero-foto hero-foto-3 absolute bottom-[3%] right-[8%] w-[52%] -rotate-[1.5deg] border border-[var(--linha-forte)] bg-[var(--superficie)] p-4 shadow-[0_6px_16px_rgb(42_36_32/.10)]">
              <p className="etiqueta flex items-center gap-2 text-[var(--argila)]"><span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--cor-marca)]" />{v.destaque.titulo}</p>
              <p className="titulo-cartaz mt-2 text-lg leading-snug text-[var(--texto)] sm:text-xl">{v.destaque.texto}</p>
            </div>
          </div>
        </Marcado>
      </div>
    </section>
  );
}
