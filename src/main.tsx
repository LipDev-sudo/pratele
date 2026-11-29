import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { AdminPage } from './app/admin/AdminPage';
import { LojaProvider, useLoja } from './app/dados/LojaContext';
import './styles/index.css';

/** Na versão da loja, espera o catálogo salvo antes de mostrar a página. */
function Conteudo() {
  const { modo } = useLoja();
  if (modo === 'carregando') {
    return <div role="status" className="flex min-h-screen items-center justify-center bg-[var(--fundo)] text-sm text-[var(--texto-2)]">Carregando o catálogo…</div>;
  }
  return window.location.pathname.replace(/\/+$/, '') === '/admin' ? <AdminPage /> : <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LojaProvider>
      <Conteudo />
    </LojaProvider>
  </StrictMode>,
);
