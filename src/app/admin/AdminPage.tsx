import { ExternalLink, LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useLoja } from "../dados/LojaContext";
import type { DadosLoja } from "../dados/tipos";
import { enviarImagem } from "../lib/imagem";
import { AbaLoja, AbaMensagens, AbaProdutos, AbaVitrine } from "./abas";

const CHAVE_SENHA = "loja-painel-senha";

const ABAS = [
  { id: "produtos", rotulo: "Produtos" },
  { id: "vitrine", rotulo: "Vitrine" },
  { id: "mensagens", rotulo: "Mensagens do WhatsApp" },
  { id: "loja", rotulo: "Loja" },
] as const;

type AbaId = (typeof ABAS)[number]["id"];

const lerSenha = () => {
  try {
    return sessionStorage.getItem(CHAVE_SENHA) ?? "";
  } catch {
    return "";
  }
};

function Entrada({ aoEntrar }: { aoEntrar: (senha: string) => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      const resp = await fetch("/api/login", { method: "POST", headers: { Authorization: `Bearer ${senha}` } });
      if (resp.ok) return aoEntrar(senha);
      setErro(resp.status === 401 ? "Senha incorreta." : "O painel ainda não está configurado. Fale com quem instalou o site.");
    } catch {
      setErro("Sem conexão. Confira a internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <form onSubmit={entrar} className="w-full max-w-sm rounded-2xl border border-border bg-card p-6">
        <h1 className="text-2xl">Painel da loja</h1>
        <p className="mt-1 text-sm text-muted-foreground">Entre para atualizar o catálogo.</p>
        <label className="mt-5 block text-sm font-medium">
          Senha
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoFocus
            required
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-foreground/40"
          />
        </label>
        {erro && <p role="alert" className="mt-3 text-sm text-[#f08a8d]">{erro}</p>}
        <button
          type="submit"
          disabled={enviando}
          className="mt-5 min-h-11 w-full rounded-xl bg-primary text-sm font-medium text-white hover:bg-[var(--cor-marca-hover)] disabled:opacity-60"
        >
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}

function Editor({ senha, aoSair }: { senha: string; aoSair: () => void }) {
  const { dados, modo, salvar } = useLoja();
  const [aba, setAba] = useState<AbaId>("produtos");
  const [rascunho, setRascunho] = useState<DadosLoja>(dados);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const sujo = JSON.stringify(rascunho) !== JSON.stringify(dados);

  const avisar = (tipo: "ok" | "erro", texto: string) => setMensagem({ tipo, texto });

  const gravar = async () => {
    setSalvando(true);
    const erro = await salvar(rascunho, senha);
    setSalvando(false);
    avisar(erro ? "erro" : "ok", erro ?? "Alterações salvas. O catálogo já está atualizado.");
  };

  /** Situação do produto (disponível, encomenda, esgotado): vale na hora, sem esperar o "Salvar". */
  const aplicarAgora = async (mudar: (d: DadosLoja) => DadosLoja) => {
    const erro = await salvar(mudar(dados), senha);
    if (erro) return avisar("erro", erro);
    setRascunho((r) => mudar(r));
    setMensagem(null);
  };

  const imagem = (arquivo: File) => enviarImagem(arquivo, modo, senha);

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Painel da loja</p>
            <h1 className="truncate text-xl">{dados.loja.negocio}</h1>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm hover:bg-secondary">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Ver catálogo
            </a>
            {modo === "servidor" && (
              <button type="button" onClick={aoSair} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm hover:bg-secondary">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </button>
            )}
          </div>
        </div>
        {modo !== "servidor" && (
          <p className="border-t border-border bg-[#e0a458]/10 px-4 py-2 text-center text-sm text-[#e0a458]">
            Demonstração: o painel funciona de verdade, mas as alterações valem só neste navegador e somem ao fechar a aba.
          </p>
        )}
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2 sm:px-4" aria-label="Seções do painel">
          {ABAS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAba(a.id)}
              aria-current={aba === a.id ? "page" : undefined}
              className={`min-h-11 shrink-0 border-b-2 px-3 text-sm transition-colors ${aba === a.id ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {a.rotulo}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {mensagem && (
          <p role={mensagem.tipo === "erro" ? "alert" : "status"} className={`mb-4 rounded-xl border px-4 py-3 text-sm ${mensagem.tipo === "erro" ? "border-[#e5484d]/40 bg-[#e5484d]/10 text-[#f08a8d]" : "border-[#4cc38a]/40 bg-[#4cc38a]/10 text-[#4cc38a]"}`}>
            {mensagem.texto}
          </p>
        )}
        {aba === "produtos" && <AbaProdutos rascunho={rascunho} salvos={dados} mudar={setRascunho} aplicarAgora={aplicarAgora} imagem={imagem} />}
        {aba === "vitrine" && <AbaVitrine rascunho={rascunho} mudar={setRascunho} imagem={imagem} />}
        {aba === "mensagens" && <AbaMensagens rascunho={rascunho} mudar={setRascunho} />}
        {aba === "loja" && <AbaLoja rascunho={rascunho} mudar={setRascunho} imagem={imagem} />}
      </main>

      {sujo && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <p className="text-sm text-muted-foreground">Você tem alterações não salvas.</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setRascunho(dados)} className="min-h-11 rounded-xl border border-border px-4 text-sm hover:bg-secondary">
                Descartar
              </button>
              <button type="button" onClick={gravar} disabled={salvando} className="min-h-11 rounded-xl bg-primary px-5 text-sm font-medium text-white hover:bg-[var(--cor-marca-hover)] disabled:opacity-60">
                {salvando ? "Salvando…" : "Salvar alterações"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminPage() {
  const { modo } = useLoja();
  const [senha, setSenha] = useState(lerSenha);

  const entrar = (s: string) => {
    try {
      sessionStorage.setItem(CHAVE_SENHA, s);
    } catch {
      /* segue só na memória */
    }
    setSenha(s);
  };
  const sair = () => {
    try {
      sessionStorage.removeItem(CHAVE_SENHA);
    } catch {
      /* nada a limpar */
    }
    setSenha("");
  };

  if (modo === "servidor" && !senha) return <Entrada aoEntrar={entrar} />;
  return <Editor senha={senha} aoSair={sair} />;
}
