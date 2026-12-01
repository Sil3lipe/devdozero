import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getTrilha, trilhas, type Licao } from "@/data/trilhas";
import { useProgresso } from "@/lib/progresso";
import { obterLicaoCompleta } from "@/lib/curso.functions";
import { CodeBlock, corTrilha, textoTrilha } from "@/components/Cabecalho";
import { Playground } from "@/components/Playground";

export const Route = createFileRoute("/trilhas/$id")({
  validateSearch: (s: Record<string, unknown>): { licao?: string } =>
    typeof s["licao"] === "string" ? { licao: s["licao"] } : {},
  loader: ({ params }) => {
    const t = getTrilha(params.id);
    if (!t) throw notFound();
    return { id: t.id };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? getTrilha(loaderData.id) : undefined;
    const titulo = t ? `Trilha ${t.nome} — devdozero` : "Trilha — devdozero";
    return {
      meta: [
        { title: titulo },
        { name: "description", content: t?.descricao ?? "Trilha de aprendizagem" },
        { property: "og:title", content: titulo },
        { property: "og:description", content: t?.descricao ?? "Trilha de aprendizagem" },
      ],
    };
  },
  component: TrilhaPage,
});

function TrilhaPage() {
  const { id } = Route.useLoaderData();
  const { licao } = Route.useSearch();
  const t = getTrilha(id)!;
  return <TrilhaConteudo key={t.id} id={t.id} licaoUrl={licao} />;
}

function TrilhaConteudo({ id, licaoUrl }: { id: string; licaoUrl?: string | undefined }) {
  const t = getTrilha(id)!;
  const nav = useNavigate({ from: "/trilhas/$id" });
  const { feita, alternar, feitas, usuario, liberado } = useProgresso();
  const buscarLicao = useServerFn(obterLicaoCompleta);
  const todas = t.modulos.flatMap((m) => m.licoes);
  const [atualId, setAtualId] = useState(() => {
    if (licaoUrl && todas.some((l) => l.id === licaoUrl)) return licaoUrl;
    return todas.find((l) => !feitas.includes(l.id))?.id ?? todas[0]!.id;
  });
  const [remota, setRemota] = useState<Licao | null>(null);
  const [carregandoLicao, setCarregandoLicao] = useState(false);

  useEffect(() => {
    if (licaoUrl && todas.some((l) => l.id === licaoUrl)) setAtualId(licaoUrl);
  }, [licaoUrl, todas]);

  useEffect(() => {
    if (atualId === "html-o-que-e" || !usuario || !liberado) { setRemota(null); return; }
    setCarregandoLicao(true);
    buscarLicao({ data: { licaoId: atualId } })
      .then((r) => setRemota(r.status === "ok" ? r.licao : null))
      .catch(() => setRemota(null))
      .finally(() => setCarregandoLicao(false));
  }, [atualId, usuario, liberado]);

  const selecionar = (novoId: string) => {
    setAtualId(novoId);
    void nav({ search: { licao: novoId }, replace: true });
  };
  const [praticar, setPraticar] = useState(false);
  const idx = Math.max(0, todas.findIndex((l) => l.id === atualId));
  const base = todas[idx]!;
  const gratuita = base.id === "html-o-que-e";
  const atual = gratuita ? base : (remota ?? base);
  const trancada = !gratuita && (!usuario || !liberado || !remota);
  const pct = Math.round((todas.filter((l) => feitas.includes(l.id)).length / todas.length) * 100);
  const proxTrilha = trilhas[trilhas.findIndex((x) => x.id === t.id) + 1];

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[280px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <h1 className={`text-3xl font-bold ${textoTrilha[t.id]}`}>{t.nome}</h1>
        <div className="mt-3 h-1.5 rounded-full bg-secondary"><div className={`h-full rounded-full ${corTrilha[t.id]}`} style={{ width: `${pct}%` }} /></div>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{pct}% concluído</p>
        <nav className="mt-6 max-h-[60vh] space-y-5 overflow-y-auto lg:max-h-[70vh]">
          {t.modulos.map((m, mi) => (
            <div key={m.titulo}>
              <p className="font-mono text-xs uppercase text-muted-foreground">Módulo {mi + 1} · {m.titulo}</p>
              <ul className="mt-1">
                {m.licoes.map((l) => (
                  <li key={l.id}>
                    <button onClick={() => selecionar(l.id)}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${l.id === atualId ? "bg-secondary font-medium" : "hover:bg-secondary"}`}>
                      <span className={`size-2 shrink-0 rounded-full ${feita(l.id) ? "bg-success" : "border border-muted-foreground"}`} />
                      <span className="flex-1">{l.titulo}</span>
                      {!liberado && l.id !== "html-o-que-e" && <span className="text-xs opacity-60">🔒</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <article key={base.id}>
        <p className="font-mono text-xs text-muted-foreground">Lição {idx + 1} de {todas.length}{gratuita && !liberado ? " · Aula demonstrativa gratuita" : ""}</p>
        <h2 className="mt-1 text-3xl font-bold">{base.titulo}</h2>
        {carregandoLicao ? (
          <p className="mt-6 text-sm text-muted-foreground">Carregando conteúdo da aula...</p>
        ) : trancada ? (
          <div className="mt-6 rounded-xl border bg-card p-8 text-center">
            <p className="text-2xl font-bold">🔒 Aula exclusiva do Curso Completo</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {!usuario ? "Entre na sua conta e ative o Curso Completo para liberar todas as 44 lições, 100 desafios e 100 projetos." : "Ative o passe completo para desbloquear esta e todas as demais aulas, desafios e projetos."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {!usuario && <Link to="/entrar" className="rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-secondary">Entrar na conta</Link>}
              <Link to="/assinar" className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Liberar Curso Completo →</Link>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-4 text-base leading-relaxed">{atual.texto}</p>
            <div className="mt-6"><CodeBlock code={atual.codigo} /></div>
            <div className="mt-6 rounded-lg border-l-4 border-js bg-secondary p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-bold uppercase">Exercício prático</p>
                <button type="button" onClick={() => setPraticar((p) => !p)} className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  {praticar ? "Fechar editor" : "Praticar aqui no navegador ▶"}
                </button>
              </div>
              <p className="mt-1 text-sm">{atual.exercicio}</p>
            </div>
            {praticar && (
              <Playground
                key={atual.id}
                abaInicial={t.id}
                inicialHtml={t.id === "html" ? atual.codigo : `<div class="caixa card pai hero galeria nav grade">\n  <h1>Teste seu ${t.nome}</h1>\n  <p class="texto">Edite à vontade.</p>\n  <button class="btn">Clique</button>\n  <ul><li>Item 1</li><li>Item 2</li></ul>\n</div>`}
                inicialCss={t.id === "css" ? atual.codigo : "body { font-family: system-ui, sans-serif; padding: 1rem; }"}
                inicialJs={t.id === "js" ? atual.codigo.replace(/<script[^>]*>.*<\/script>\s*/g, "") : ""}
              />
            )}
            <QuizBox licao={atual} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
              <button onClick={() => alternar(atual.id)} className={`rounded-md px-4 py-2 text-sm font-medium ${feita(atual.id) ? "bg-success text-primary-foreground" : "border hover:bg-secondary"}`}>
                {feita(atual.id) ? "✓ Concluída" : "Marcar como concluída"}
              </button>
              <div className="flex gap-2">
                <button disabled={idx === 0} onClick={() => selecionar(todas[idx - 1]!.id)} className="rounded-md border px-4 py-2 text-sm disabled:opacity-40">← Anterior</button>
                {idx < todas.length - 1 ? (
                  <button onClick={() => { if (!feita(atual.id)) alternar(atual.id); selecionar(todas[idx + 1]!.id); window.scrollTo({ top: 0 }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Próxima →</button>
                ) : proxTrilha ? (
                  <Link to="/trilhas/$id" params={{ id: proxTrilha.id }} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Ir para {proxTrilha.nome} →</Link>
                ) : (
                  <Link to="/projetos" className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Ver projetos →</Link>
                )}
              </div>
            </div>
          </>
        )}
      </article>
    </main>
  );
}

function QuizBox({ licao }: { licao: Licao }) {
  const [escolha, setEscolha] = useState<number | null>(null);
  const q = licao.quiz;
  return (
    <div className="mt-6 rounded-lg border bg-card p-4">
      <p className="font-mono text-xs font-bold uppercase">Teste rápido</p>
      <p className="mt-1 font-medium">{q.pergunta}</p>
      <div className="mt-3 grid gap-2">
        {q.opcoes.map((o, i) => {
          const estado = escolha === null ? "" : i === q.correta ? "border-success bg-success/10" : i === escolha ? "border-destructive bg-destructive/10" : "opacity-60";
          return (
            <button key={o} disabled={escolha !== null} onClick={() => setEscolha(i)} className={`rounded-md border px-3 py-2 text-left font-mono text-sm ${estado}`}>{o}</button>
          );
        })}
      </div>
      {escolha !== null && (
        <p className="mt-3 text-sm">{escolha === q.correta ? "Correto! 🎉" : "Quase — revise o texto acima."} <button onClick={() => setEscolha(null)} className="ml-2 underline">tentar de novo</button></p>
      )}
    </div>
  );
}
