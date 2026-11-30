import { useLoja } from './dados/LojaContext';
import { Abertura } from './efeitos/Abertura';
import { Abertura3D } from './efeitos/Abertura3D';

// A cena 3D (e o Three.js) só é baixada quando a abertura vai aparecer.
const carregarVitrine = () => import('./efeitos/cenaVitrine');
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { loja } from '../loja';
import { CatalogFooter } from './components/CatalogFooter';
import { CatalogHeader } from './components/CatalogHeader';
import { FeaturesSection } from './components/FeaturesSection';
import { HeroSection } from './components/HeroSection';
import { MarcadoresContext } from './components/Marcado';
import { ProductCatalog } from './components/ProductCatalog';
import { WhatsAppFloating } from './components/WhatsAppFloating';
import './efeitos/efeitos';

export default function App() {
  const { dados } = useLoja();
  const [query, setQuery] = useState('');
  const [marcadores, setMarcadores] = useState(loja.demonstracao);
  return (
    <MarcadoresContext.Provider value={marcadores}>
      <div className="min-h-screen bg-[var(--fundo)] text-[var(--texto)]">
        <Abertura3D
          carregar={carregarVitrine}
          opcoes={{ cor: dados.loja.cor, fotos: dados.produtos.map((p) => p.image).filter(Boolean) }}
          titulo={dados.loja.negocio}
          subtitulo={dados.vitrine.chamada}
          logo={dados.loja.logo}
          reserva={<Abertura nome={dados.loja.negocio} chamada={dados.vitrine.chamada} logo={dados.loja.logo} />}
        />
        <a className="skip-link" href="#catalogo">Ir para o catálogo</a>
        <CatalogHeader query={query} onQueryChange={setQuery} />
        <main>
          <HeroSection />
          <ProductCatalog query={query} onQueryChange={setQuery} />
          <FeaturesSection />
        </main>
        <CatalogFooter />
        <WhatsAppFloating />
        {loja.demonstracao ? (
          <button
            type="button"
            onClick={() => setMarcadores((v) => !v)}
            aria-pressed={marcadores}
            className="foco fixed bottom-28 right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--linha-forte)] bg-[var(--elevado)]/85 px-4 text-[13px] font-medium text-[var(--texto-2)] backdrop-blur-md transition-colors hover:bg-[#262a31] hover:text-[var(--texto)] sm:bottom-32 sm:right-6"
          >
            {marcadores ? <EyeOff aria-hidden="true" className="size-4" strokeWidth={1.5} /> : <Eye aria-hidden="true" className="size-4" strokeWidth={1.5} />}
            <span className="hidden sm:inline">{marcadores ? 'Ocultar marcações' : 'Ver onde entra sua marca'}</span>
            <span className="sm:hidden">Marcações</span>
          </button>
        ) : null}
      </div>
    </MarcadoresContext.Provider>
  );
}
