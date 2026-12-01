import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getProjeto, projetos, type Projeto } from "@/data/projetos";
import { useProgresso } from "@/lib/progresso";
import { obterProjetoCompleto } from "@/lib/curso.functions";
import { abrirTiraDuvidas } from "@/components/TiraDuvidas";
import { Playground } from "@/components/Playground";

const LINKS_KEY = "devdozero:projetos-links";

const RE_REPO = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/i;
const RE_DEMO = /^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}/i;

export function lerLinksProjetos(): Record<string, { repo?: string; demo?: string }> {
  try {
    const cru = JSON.parse(localStorage.getItem(LINKS_KEY) ?? "{}") as Record<string, { repo?: unknown; demo?: unknown }>;
    const limpo: Record<string, { repo?: string; demo?: string }> = {};
    for (const [k, v] of Object.entries(cru)) {
      const r = typeof v?.repo === "string" && RE_REPO.test(v.repo) ? v.repo : undefined;
      const d = typeof v?.demo === "string" && RE_DEMO.test(v.demo) ? v.demo : undefined;
      if (r || d) limpo[k] = { ...(r ? { repo: r } : {}), ...(d ? { demo: d } : {}) };
    }
    return limpo;
  } catch { return {}; }
}

export const Route = createFileRoute("/projetos/$slug")({
  loader: ({ params }) => {
    const p = getProjeto(params.slug);
    if (!p) throw notFound();
    return { slug: p.slug };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getProjeto(loaderData.slug) : undefined;
    const t = p ? `${p.nome} — projeto guiado | devdozero` : "Projeto | devdozero";
    return { meta: [
      { title: t }, { name: "description", content: p?.resumo ?? "Projeto guiado" },
      { property: "og:title", content: t }, { property: "og:description", content: p?.resumo ?? "Projeto guiado" },
    ] };
  },
  component: ProjetoPage,
});

function ProjetoPage() {
  const { slug } = Route.useLoaderData();
  const base = getProjeto(slug)!;
  const { feita, alternar, usuario, liberado } = useProgresso();
  const buscarProjeto = useServerFn(obterProjetoCompleto);
  const [remoto, setRemoto] = useState<Projeto | null>(null);
  const p = base.n === 1 ? base : (remoto ?? base);
  const trancado = base.n > 1 && (!usuario || !liberado || !remoto);
  const prox = projetos[p.n];
  const pid = "proj-" + p.slug;
  const [verEditor, setVerEditor] = useState(false);
  const [repo, setRepo] = useState("");
  const [demo, setDemo] = useState("");
  const [msgLink, setMsgLink] = useState("");

  useEffect(() => {
    const atual = lerLinksProjetos()[base.slug];
    setRepo(atual?.repo ?? "");
    setDemo(atual?.demo ?? "");
    setMsgLink("");
    if (base.n > 1 && usuario && liberado) {
      buscarProjeto({ data: { slug: base.slug } }).then((r) => setRemoto(r.status === "ok" ? r.projeto : null)).catch(() => setRemoto(null));
    } else {
      setRemoto(null);
    }
  }, [base.slug, base.n, usuario, liberado]);

  const salvarLinks = (e: React.FormEvent) => {
    e.preventDefault();
    const r = repo.trim(), d = demo.trim();
    if ((r && !RE_REPO.test(r)) || (d && !RE_DEMO.test(d))) {
      setMsgLink("Informe URLs seguras com https:// (repositório em https://github.com/usuario/repo).");
      return;
    }
    const todos = lerLinksProjetos();
    todos[p.slug] = { ...(r ? { repo: r } : {}), ...(d ? { demo: d } : {}) };
    localStorage.setItem(LINKS_KEY, JSON.stringify(todos));
    if ((r || d) && !feita(pid)) alternar(pid);
    setMsgLink("Links do projeto salvos!");
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/projetos" className="text-sm text-muted-foreground hover:underline">← Todos os projetos</Link>
      <p className="mt-6 font-mono text-xs text-muted-foreground">#{String(p.n).padStart(3, "0")} · {p.nivel} · {p.stack.join(" + ")}</p>
      <h1 className="mt-1 text-4xl font-bold">{p.nome}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{p.resumo}</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-xs font-bold uppercase">Funcionalidades obrigatórias</h2>
        <button type="button" onClick={() => setVerEditor((v) => !v)} className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
          {verEditor ? "Fechar rascunho" : "Prototipar no navegador ▶"}
        </button>
      </div>
      <ul className="mt-2 flex flex-wrap gap-2">{p.funcionalidades.map((f) => <li key={f} className="rounded-md bg-secondary px-3 py-1 text-sm">{f}</li>)}</ul>

      {verEditor && (
        <Playground
          key={p.slug}
          inicialHtml={`<header>\n  <h1>${p.nome}</h1>\n  <p>${p.resumo}</p>\n</header>\n<main id="app">\n  <!-- Implemente: ${p.funcionalidades.join(", ")} -->\n</main>`}
          inicialCss={`:root {\n  --cor-destaque: #2563eb;\n}\n* { box-sizing: border-box; }\nbody {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 1.5rem;\n}`}
          inicialJs={p.stack.includes("JS") ? `// Lógica de ${p.nome}\nconsole.log("Iniciando ${p.nome}...");` : ""}
        />
      )}

      <h2 className="mt-10 text-2xl font-bold">Guia passo a passo</h2>
      {trancado ? (
        <div className="mt-4 rounded-xl border bg-card p-6 text-center">
          <p className="text-lg font-bold">🔒 Guia passo a passo exclusivo do Curso Completo</p>
          <p className="mt-1 text-sm text-muted-foreground">Desbloqueie o guia detalhado dos 100 projetos de portfólio.</p>
          <Link to={usuario ? "/assinar" : "/entrar"} className="mt-4 inline-block rounded-md bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground">
            {usuario ? "Liberar Curso Completo →" : "Entrar para desbloquear →"}
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Tente sozinho primeiro. Abra um passo só quando travar.</p>
          <ol className="mt-4 space-y-2">
            {p.guia.map((g, i) => {
              const id = `${pid}-p${i}`;
              return (
                <li key={id}>
                  <details className="group rounded-lg border bg-card">
                    <summary className="flex cursor-pointer items-center gap-3 p-4">
                      <button onClick={(e) => { e.preventDefault(); alternar(id); }} aria-label="Marcar passo"
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${feita(id) ? "border-success bg-success text-primary-foreground" : ""}`}>
                        {feita(id) ? "✓" : i + 1}
                      </button>
                      <span className="font-medium">{g.titulo}</span>
                    </summary>
                    <div className="border-t px-4 py-3 text-sm">
                      <p>{g.detalhe}</p>
                      <button onClick={() => abrirTiraDuvidas(`${g.titulo} ${p.stack.at(-1)}`)} className="mt-3 rounded-md border px-3 py-1.5 text-xs hover:bg-secondary">Ainda preso? Perguntar ao tira-dúvidas</button>
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <form onSubmit={salvarLinks} className="mt-10 rounded-xl border bg-card p-5 space-y-3">
        <h2 className="font-bold">Sua entrega no GitHub</h2>
        <p className="text-xs text-muted-foreground">Guarde o link do repositório e da página publicada para montar sua vitrine de portfólio.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/seu-user/projeto" className="rounded-md border bg-background px-3 py-2 text-sm" />
          <input value={demo} onChange={(e) => setDemo(e.target.value)} placeholder="https://seu-user.github.io/projeto" className="rounded-md border bg-background px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">Salvar links</button>
          {RE_REPO.test(repo.trim()) && <a href={repo.trim()} target="_blank" rel="noopener noreferrer" className="text-xs underline">Abrir repositório ↗</a>}
          {RE_DEMO.test(demo.trim()) && <a href={demo.trim()} target="_blank" rel="noopener noreferrer" className="text-xs underline">Ver online ↗</a>}
          {msgLink && <span className="text-xs text-muted-foreground">{msgLink}</span>}
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
        <button onClick={() => alternar(pid)} className={`rounded-md px-4 py-2 text-sm font-medium ${feita(pid) ? "bg-success text-primary-foreground" : "border"}`}>{feita(pid) ? "✓ Publicado no GitHub" : "Marcar como publicado"}</button>
        {prox && <Link to="/projetos/$slug" params={{ slug: prox.slug }} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Próximo: {prox.nome} →</Link>}
      </div>
    </main>
  );
}
