import { Copy, ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { SITUACOES, novoId, situacaoDe } from "../dados/regras";
import { escurecer } from "../dados/padrao";
import type { DadosLoja, ProdutoLoja, Situacao } from "../dados/tipos";

type Mudar = (fn: (d: DadosLoja) => DadosLoja) => void;

const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const lerReais = (texto: string) => {
  const n = Number(texto.replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
};
const paraTexto = (v: number) => v.toFixed(2).replace(".", ",");

const campo = "mt-1.5 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-foreground/40";
const botao = "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm hover:bg-secondary";

function Cartao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-lg">{titulo}</h2>
      {descricao && <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Escolha de foto com prévia; a compressão e o envio ficam em lib/imagem. */
function CampoFoto({ rotulo, valor, aoMudar, imagem }: { rotulo: string; valor: string; aoMudar: (url: string) => void; imagem: (f: File) => Promise<string> }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState("");
  const escolher = async (arquivo?: File) => {
    if (!arquivo) return;
    setEstado("Enviando a foto…");
    try {
      aoMudar(await imagem(arquivo));
      setEstado("");
    } catch (e) {
      setEstado(e instanceof Error ? e.message : "Não foi possível usar essa foto.");
    }
  };
  return (
    <div>
      <p className="text-sm font-medium">{rotulo}</p>
      <div className="mt-1.5 flex items-center gap-3">
        {valor ? (
          <img src={valor} alt="" className="h-20 w-28 rounded-xl border border-border object-cover" />
        ) : (
          <span className="flex h-20 w-28 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">sem foto</span>
        )}
        <div className="flex flex-col gap-2">
          <button type="button" className={botao} onClick={() => entrada.current?.click()}>
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            {valor ? "Trocar foto" : "Escolher foto"}
          </button>
          {valor && (
            <button type="button" className={botao} onClick={() => aoMudar("")}>
              <X className="h-4 w-4" aria-hidden="true" />
              Remover
            </button>
          )}
        </div>
      </div>
      <input ref={entrada} type="file" accept="image/*" hidden onChange={(e) => escolher(e.target.files?.[0])} aria-label={rotulo} />
      {estado && <p className="mt-1.5 text-xs text-muted-foreground" role="status">{estado}</p>}
    </div>
  );
}

// ---------------- Produtos ----------------

const produtoNovo = (d: DadosLoja): ProdutoLoja => ({
  id: novoId("novo produto", d.produtos.map((p) => p.id)),
  name: "",
  description: "",
  price: 0,
  image: "",
  category: d.produtos[0]?.category ?? "",
  material: "",
  leadTime: "",
});

function EditorProduto({ produto, dados, aoSalvar, aoFechar, aoExcluir, imagem }: {
  produto: ProdutoLoja;
  dados: DadosLoja;
  aoSalvar: (p: ProdutoLoja) => void;
  aoFechar: () => void;
  aoExcluir: () => void;
  imagem: (f: File) => Promise<string>;
}) {
  const [p, setP] = useState(produto);
  const [preco, setPreco] = useState(produto.price ? paraTexto(produto.price) : "");
  const [erro, setErro] = useState("");
  const categorias = [...new Set(dados.produtos.map((x) => x.category).filter(Boolean))];

  const concluir = () => {
    if (!p.name.trim()) return setErro("Dê um nome ao produto.");
    if (!p.category.trim()) return setErro("Escolha ou escreva uma categoria.");
    aoSalvar({ ...p, name: p.name.trim(), category: p.category.trim(), price: lerReais(preco) });
  };

  return (
    <div className="rounded-2xl border border-foreground/30 bg-card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base">{produto.name ? `Editar ${produto.name}` : "Novo produto"}</h3>
        <button type="button" onClick={aoFechar} className={botao} aria-label="Fechar sem salvar o produto"><X className="h-4 w-4" aria-hidden="true" /></button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Nome<input className={campo} value={p.name} maxLength={80} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
        <label className="text-sm font-medium">Preço inicial (R$)<input className={campo} inputMode="decimal" placeholder="0,00" value={preco} onChange={(e) => setPreco(e.target.value)} /></label>
        <label className="text-sm font-medium sm:col-span-2">Descrição<textarea className={`${campo} min-h-20 py-2`} value={p.description} maxLength={400} onChange={(e) => setP({ ...p, description: e.target.value })} /></label>
        <label className="text-sm font-medium">Categoria
          <input className={campo} list="categorias-loja" value={p.category} maxLength={40} onChange={(e) => setP({ ...p, category: e.target.value })} />
          <datalist id="categorias-loja">{categorias.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <label className="text-sm font-medium">Situação
          <select className={campo} value={situacaoDe(p)} onChange={(e) => setP({ ...p, situacao: e.target.value as Situacao })}>
            {SITUACOES.map((s) => <option key={s.id} value={s.id}>{s.rotulo}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">{dados.catalogo.rotuloAtributo}<input className={campo} value={p.material} maxLength={80} onChange={(e) => setP({ ...p, material: e.target.value })} /></label>
        <label className="text-sm font-medium">{dados.catalogo.rotuloPrazo}<input className={campo} placeholder="Ex.: Pronto em até 7 dias" value={p.leadTime} maxLength={60} onChange={(e) => setP({ ...p, leadTime: e.target.value })} /></label>
        <CampoFoto rotulo="Foto" valor={p.image} aoMudar={(image) => setP({ ...p, image })} imagem={imagem} />
      </div>
      {erro && <p role="alert" className="mt-4 text-sm text-[#f08a8d]">{erro}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-2">
        <button type="button" className={`${botao} text-[#f08a8d]`} onClick={aoExcluir}><Trash2 className="h-4 w-4" aria-hidden="true" />Excluir produto</button>
        <button type="button" onClick={concluir} className="min-h-11 rounded-xl bg-primary px-5 text-sm font-medium text-white hover:bg-[var(--cor-marca-hover)]">Concluir</button>
      </div>
    </div>
  );
}

export function AbaProdutos({ rascunho, salvos, mudar, aplicarAgora, imagem }: {
  rascunho: DadosLoja;
  salvos: DadosLoja;
  mudar: Mudar;
  aplicarAgora: (fn: (d: DadosLoja) => DadosLoja) => void;
  imagem: (f: File) => Promise<string>;
}) {
  const [editando, setEditando] = useState<ProdutoLoja | null>(null);
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const produtos = rascunho.produtos.filter((p) => !termo || `${p.name} ${p.category}`.toLocaleLowerCase("pt-BR").includes(termo));

  const salvarProduto = (p: ProdutoLoja) => {
    mudar((d) => {
      const existe = d.produtos.some((x) => x.id === p.id);
      const id = existe ? p.id : novoId(p.name, d.produtos.map((x) => x.id));
      return { ...d, produtos: existe ? d.produtos.map((x) => (x.id === p.id ? p : x)) : [...d.produtos, { ...p, id }] };
    });
    setEditando(null);
  };
  const mudarSituacao = (id: string, situacao: Situacao) => {
    const aplicar = (d: DadosLoja) => ({ ...d, produtos: d.produtos.map((x) => (x.id === id ? { ...x, situacao } : x)) });
    // Produto já salvo: vale na hora. Produto novo, ainda não salvo: só no rascunho.
    if (salvos.produtos.some((x) => x.id === id)) aplicarAgora(aplicar);
    else mudar(aplicar);
  };

  return (
    <div className="grid gap-4">
      {editando && (
        <EditorProduto key={editando.id} produto={editando} dados={rascunho} imagem={imagem}
          aoSalvar={salvarProduto} aoFechar={() => setEditando(null)}
          aoExcluir={() => { mudar((d) => ({ ...d, produtos: d.produtos.filter((x) => x.id !== editando.id) })); setEditando(null); }} />
      )}
      <Cartao titulo="Produtos" descricao="A situação (disponível, sob encomenda, esgotado) vale na hora. O resto entra no site quando você clica em Salvar.">
        <div className="flex flex-wrap items-center gap-3">
          <input type="search" placeholder="Buscar produto" aria-label="Buscar produto" value={busca} onChange={(e) => setBusca(e.target.value)} className={`${campo} mt-0 max-w-xs`} />
          <button type="button" className={botao} onClick={() => setEditando(produtoNovo(rascunho))}><Plus className="h-4 w-4" aria-hidden="true" />Novo produto</button>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {produtos.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
              {p.image ? <img src={p.image} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="h-14 w-14 rounded-lg bg-secondary" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.category} · {reais(p.price)}</p>
              </div>
              <select aria-label={`Situação de ${p.name}`} value={situacaoDe(p)} onChange={(e) => mudarSituacao(p.id, e.target.value as Situacao)} className={`${campo} mt-0 w-40`}>
                {SITUACOES.map((s) => <option key={s.id} value={s.id}>{s.rotulo}</option>)}
              </select>
              <button type="button" className={botao} onClick={() => setEditando(p)} aria-label={`Editar ${p.name}`}><Pencil className="h-4 w-4" aria-hidden="true" /></button>
              <button type="button" className={botao} aria-label={`Duplicar ${p.name}`}
                onClick={() => mudar((d) => ({ ...d, produtos: [...d.produtos, { ...p, id: novoId(p.name, d.produtos.map((x) => x.id)), name: `${p.name} (cópia)` }] }))}>
                <Copy className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </Cartao>
    </div>
  );
}

// ---------------- Vitrine ----------------

export function AbaVitrine({ rascunho, mudar, imagem }: { rascunho: DadosLoja; mudar: Mudar; imagem: (f: File) => Promise<string> }) {
  const v = rascunho.vitrine;
  const mudarV = (campos: Partial<DadosLoja["vitrine"]>) => mudar((d) => ({ ...d, vitrine: { ...d.vitrine, ...campos } }));
  const mudarImagem = (n: 0 | 1, campos: Partial<DadosLoja["vitrine"]["imagens"][number]>) =>
    mudarV({ imagens: v.imagens.map((img, k) => (k === n ? { ...img, ...campos } : img)) as DadosLoja["vitrine"]["imagens"] });

  return (
    <div className="grid gap-4">
      <Cartao titulo="Capa do catálogo" descricao="O primeiro bloco que o cliente vê ao abrir o site.">
        <div className="grid gap-4">
          <label className="text-sm font-medium">Chamada<input className={campo} value={v.chamada} maxLength={100} onChange={(e) => mudarV({ chamada: e.target.value })} /></label>
          <label className="text-sm font-medium">Título<input className={campo} value={v.titulo} maxLength={120} onChange={(e) => mudarV({ titulo: e.target.value })} /></label>
          <label className="text-sm font-medium">Texto<textarea className={`${campo} min-h-20 py-2`} value={v.texto} maxLength={400} onChange={(e) => mudarV({ texto: e.target.value })} /></label>
        </div>
      </Cartao>
      <Cartao titulo="Fotos e destaque">
        <div className="grid gap-6 sm:grid-cols-2">
          {([0, 1] as const).map((n) => (
            <div key={n} className="grid gap-3">
              <CampoFoto rotulo={n === 0 ? "Foto grande" : "Foto menor"} valor={v.imagens[n].src} aoMudar={(src) => mudarImagem(n, { src })} imagem={imagem} />
              <label className="text-sm font-medium">Descrição da foto (para leitores de tela)
                <input className={campo} value={v.imagens[n].alt} maxLength={120} onChange={(e) => mudarImagem(n, { alt: e.target.value })} />
              </label>
            </div>
          ))}
          <label className="text-sm font-medium">Destaque: título<input className={campo} value={v.destaque.titulo} maxLength={60} onChange={(e) => mudarV({ destaque: { ...v.destaque, titulo: e.target.value } })} /></label>
          <label className="text-sm font-medium">Destaque: texto<input className={campo} value={v.destaque.texto} maxLength={120} onChange={(e) => mudarV({ destaque: { ...v.destaque, texto: e.target.value } })} /></label>
        </div>
      </Cartao>
    </div>
  );
}

// ---------------- Mensagens ----------------

export function AbaMensagens({ rascunho, mudar }: { rascunho: DadosLoja; mudar: Mudar }) {
  const m = rascunho.mensagens;
  const exemplo = rascunho.produtos[0];
  const mudarM = (campos: Partial<DadosLoja["mensagens"]>) => mudar((d) => ({ ...d, mensagens: { ...d.mensagens, ...campos } }));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Cartao titulo="Mensagens que o cliente envia" descricao="O texto já vem escrito quando o cliente abre o WhatsApp da loja.">
        <div className="grid gap-4">
          <label className="text-sm font-medium">Botão geral do WhatsApp<textarea className={`${campo} min-h-20 py-2`} value={m.geral} maxLength={500} onChange={(e) => mudarM({ geral: e.target.value })} /></label>
          <label className="text-sm font-medium">Ao consultar um produto<textarea className={`${campo} min-h-20 py-2`} value={m.produto} maxLength={500} onChange={(e) => mudarM({ produto: e.target.value })} /></label>
        </div>
      </Cartao>
      <Cartao titulo="Como chega para você" descricao="Exemplo com o primeiro produto do catálogo.">
        <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-[#144d33] p-4 text-sm leading-6 text-white">
          {[m.produto, "", `*${exemplo?.name ?? "Produto"}*`, `A partir de ${reais(exemplo?.price ?? 0)}`, "", "Quero conversar sobre disponibilidade e acabamento."].join("\n")}
        </div>
      </Cartao>
    </div>
  );
}

// ---------------- Loja ----------------

export function AbaLoja({ rascunho, mudar, imagem }: { rascunho: DadosLoja; mudar: Mudar; imagem: (f: File) => Promise<string> }) {
  const l = rascunho.loja;
  const c = rascunho.catalogo;
  const mudarL = (campos: Partial<DadosLoja["loja"]>) => mudar((d) => ({ ...d, loja: { ...d.loja, ...campos } }));
  const mudarC = (campos: Partial<DadosLoja["catalogo"]>) => mudar((d) => ({ ...d, catalogo: { ...d.catalogo, ...campos } }));
  return (
    <div className="grid gap-4">
      <Cartao titulo="Dados da loja">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Nome da loja<input className={campo} value={l.negocio} maxLength={80} onChange={(e) => mudarL({ negocio: e.target.value })} /></label>
          <label className="text-sm font-medium">WhatsApp da loja
            <input className={campo} inputMode="tel" placeholder="5581999999999" value={l.whatsapp} onChange={(e) => mudarL({ whatsapp: e.target.value.replace(/\D/g, "").slice(0, 15) })} />
            <span className="mt-1 block text-xs font-normal text-muted-foreground">Só números, com 55 e DDD.</span>
          </label>
          <label className="text-sm font-medium">Cor da marca
            <span className="mt-1.5 flex items-center gap-3">
              <input type="color" value={l.cor} onChange={(e) => mudarL({ cor: e.target.value, corEscura: escurecer(e.target.value) })} className="h-11 w-16 cursor-pointer rounded-lg border border-border bg-background" />
              <span className="text-sm text-muted-foreground">Usada nos botões e destaques.</span>
            </span>
          </label>
          <CampoFoto rotulo="Logo" valor={l.logo ?? ""} aoMudar={(logo) => mudarL({ logo: logo || undefined })} imagem={imagem} />
        </div>
      </Cartao>
      <Cartao titulo="Seção de produtos" descricao="Os rótulos mudam conforme o que a loja vende: Material e Prazo, Tamanho e Entrega, Sabor e Validade.">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Título<input className={campo} value={c.titulo} maxLength={100} onChange={(e) => mudarC({ titulo: e.target.value })} /></label>
          <label className="text-sm font-medium">Texto<input className={campo} value={c.texto} maxLength={300} onChange={(e) => mudarC({ texto: e.target.value })} /></label>
          <label className="text-sm font-medium">Rótulo do atributo<input className={campo} value={c.rotuloAtributo} maxLength={30} onChange={(e) => mudarC({ rotuloAtributo: e.target.value })} /></label>
          <label className="text-sm font-medium">Rótulo do prazo<input className={campo} value={c.rotuloPrazo} maxLength={30} onChange={(e) => mudarC({ rotuloPrazo: e.target.value })} /></label>
        </div>
      </Cartao>
    </div>
  );
}
