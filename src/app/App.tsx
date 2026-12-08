import { useLoja } from './dados/LojaContext';
import { avisarPronto } from './efeitos/abertura';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  const { dados, modo } = useLoja();
  const [query, setQuery] = useState('');
  // As marcações começam desligadas: a demonstração abre limpa, como ficaria para o cliente.
  const [marcadores, setMarcadores] = useState(false);
  // A abertura espera os dados da loja e a foto principal da vitrine.
  const avisou = useRef(false);
  useEffect(() => {
    if (modo === 'carregando' || avisou.current) return;
    avisou.current = true;
    avisarPronto(dados.loja.negocio, dados.vitrine.imagens[0]?.src);
  }, [modo, dados]);
  return (
    <MarcadoresContext.Provider value={marcadores}>
      <div className="min-h-screen bg-[var(--fundo)] text-[var(--texto)]">
        <a className="skip-link" href="#catalogo">Ir para o catálogo</a>
        <CatalogHeader query={query} onQueryChange={setQuery} />
        <main>
          <HeroSection />
          <ProductCatalog query={query} onQueryChange={setQuery} />
          <FeaturesSection />
        </main>
        <CatalogFooter
          extra={loja.demonstracao ? (
            // No celular o botão de marcações fica no rodapé, para não cobrir fotos e botões.
            <button type="button" onClick={() => setMarcadores((v) => !v)} aria-pressed={marcadores} className="footer-link sm:hidden">
              {marcadores ? 'Ocultar marcações' : 'Ver onde entra sua marca'}
            </button>
          ) : null}
        />
        <WhatsAppFloating />
        {loja.demonstracao ? (
          <button
            type="button"
            onClick={() => setMarcadores((v) => !v)}
            aria-pressed={marcadores}
            className="foco fixed bottom-28 right-4 z-40 hidden min-h-11 items-center gap-2 rounded-full border border-[var(--linha-forte)] bg-[var(--elevado)]/85 px-4 text-[13px] font-medium text-[var(--texto-2)] backdrop-blur-md transition-colors hover:bg-[var(--superficie)] hover:text-[var(--texto)] sm:bottom-32 sm:right-6 sm:inline-flex"
          >
            {marcadores ? <EyeOff aria-hidden="true" className="size-4" strokeWidth={1.5} /> : <Eye aria-hidden="true" className="size-4" strokeWidth={1.5} />}
            {marcadores ? 'Ocultar marcações' : 'Ver onde entra sua marca'}
          </button>
        ) : null}
      </div>
    </MarcadoresContext.Provider>
  );
}
