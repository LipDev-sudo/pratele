import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loja } from "../../loja";
import { dadosIniciais } from "./padrao";
import { validarDados } from "./regras";
import type { DadosLoja } from "./tipos";

/**
 * "servidor": o catálogo vem de /api/loja (Cloudflare Pages + KV) e o painel grava lá.
 * "demonstracao": sem servidor (demo pública ou desenvolvimento); o painel funciona,
 * mas as alterações valem só neste navegador.
 */
export type Modo = "carregando" | "servidor" | "demonstracao";

const CHAVE_DEMO = "loja-demonstracao";

interface LojaContextType {
  dados: DadosLoja;
  modo: Modo;
  /** Grava os dados. No servidor exige a senha do painel. Devolve o erro, se houver. */
  salvar: (novos: DadosLoja, senha?: string) => Promise<string | null>;
}

const LojaContext = createContext<LojaContextType | null>(null);

function lerDemonstracao(): DadosLoja {
  try {
    const salvo = sessionStorage.getItem(CHAVE_DEMO);
    if (salvo) {
      const r = validarDados(JSON.parse(salvo), { fotosNoNavegador: true });
      if (r.ok) return r.dados;
    }
  } catch {
    /* sessão indisponível: segue com o catálogo inicial */
  }
  return dadosIniciais;
}

export function LojaProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<Modo>(loja.demonstracao ? "demonstracao" : "carregando");
  const [dados, setDados] = useState<DadosLoja>(() => (loja.demonstracao ? lerDemonstracao() : dadosIniciais));

  useEffect(() => {
    if (loja.demonstracao) return;
    let ativo = true;
    fetch("/api/loja", { cache: "no-store" })
      .then(async (resp) => {
        const json = (resp.headers.get("content-type") ?? "").includes("application/json");
        if (!json) return { modo: "demonstracao" as const, dados: lerDemonstracao() }; // sem API (ex.: vite dev)
        if (resp.status === 404) return { modo: "servidor" as const, dados: dadosIniciais }; // nada salvo ainda
        const r = validarDados(await resp.json());
        return { modo: "servidor" as const, dados: r.ok ? r.dados : dadosIniciais };
      })
      .catch(() => ({ modo: "demonstracao" as const, dados: lerDemonstracao() }))
      .then((r) => {
        if (!ativo) return;
        setDados(r.dados);
        setModo(r.modo);
      });
    return () => {
      ativo = false;
    };
  }, []);

  // Cor da loja, que pode mudar pelo painel.
  useEffect(() => {
    const raiz = document.documentElement.style;
    raiz.setProperty("--cor-marca", dados.loja.cor);
    raiz.setProperty("--cor-marca-hover", dados.loja.corEscura);
  }, [dados.loja.cor, dados.loja.corEscura]);

  const salvar = useCallback(
    async (novos: DadosLoja, senha?: string) => {
      const r = validarDados(novos, { fotosNoNavegador: modo !== "servidor" });
      if (!r.ok) return r.erro;
      if (modo !== "servidor") {
        try {
          sessionStorage.setItem(CHAVE_DEMO, JSON.stringify(r.dados));
        } catch {
          return "Não foi possível guardar neste navegador. Tente uma foto menor.";
        }
        setDados(r.dados);
        return null;
      }
      try {
        const resp = await fetch("/api/loja", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${senha ?? ""}` },
          body: JSON.stringify(r.dados),
        });
        if (resp.status === 401) return "Senha incorreta. Entre de novo no painel.";
        if (!resp.ok) return ((await resp.json().catch(() => ({}))) as { erro?: string }).erro ?? "Não foi possível salvar.";
      } catch {
        return "Sem conexão. Confira a internet e tente de novo.";
      }
      setDados(r.dados);
      return null;
    },
    [modo],
  );

  const valor = useMemo(
    () => ({ dados, modo, salvar }),
    [dados, modo, salvar],
  );

  return <LojaContext.Provider value={valor}>{children}</LojaContext.Provider>;
}

export function useLoja() {
  const contexto = useContext(LojaContext);
  if (!contexto) throw new Error("useLoja precisa estar dentro de LojaProvider");
  return contexto;
}
