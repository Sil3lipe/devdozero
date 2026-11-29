import { createFileRoute, Link } from "@tanstack/react-router";
import { trilhas, totalLicoes } from "@/data/trilhas";
import { desafios } from "@/data/desafios";
import { projetos } from "@/data/projetos";
import { htmlTags } from "@/data/referencia";
import { useProgresso } from "@/lib/progresso";
import { corTrilha } from "@/components/Cabecalho";
import { FormCadastro } from "@/components/FormCadastro";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "devdozero — Aprenda desenvolvimento web do zero" },
      { name: "description", content: "Aprenda HTML, CSS e JavaScript de forma gradual com trilhas, flashcards, quizzes e projetos para seu portfólio no GitHub." },
      { property: "og:title", content: "devdozero — Aprenda desenvolvimento web do zero" },
      { property: "og:description", content: "Trilhas progressivas, memorização e projetos de portfólio." },
    ],
  }),
  component: Index,
});

function Index() {
  const { feitas, usuario, ofensiva } = useProgresso();
  const todasLicoes = trilhas.flatMap((t) => t.modulos.flatMap((m) => m.licoes.map((l) => ({ trilha: t, licao: l }))));
  const licoesFeitas = todasLicoes.filter((x) => feitas.includes(x.licao.id)).length;
  const proxima = todasLicoes.find((x) => !feitas.includes(x.licao.id));
  const desafiosFeitos = desafios.filter((d) => feitas.includes("des-" + d.n)).length;
  const projetosFeitos = projetos.filter((p) => feitas.includes("proj-" + p.slug)).length;
  const conquistas = trilhas.filter((t) => t.modulos.flatMap((m) => m.licoes).every((l) => feitas.includes(l.id)));
  const iniciou = licoesFeitas > 0 || desafiosFeitos > 0 || projetosFeitos > 0 || !!usuario;

  return (
    <main className="mx-auto max-w-6xl px-4">
      <section className={`grid items-center gap-10 py-16 sm:py-20 ${!usuario ? "lg:grid-cols-[1fr_380px]" : ""}`}>
        <div>
        <p className="font-mono text-sm text-muted-foreground">// do primeiro &lt;p&gt; ao portfólio</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
          Aprenda a construir a web, <span className="text-html">uma</span> <span className="text-css">camada</span> <span className="text-js">por vez</span>.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Trilhas progressivas de HTML, CSS e JavaScript, exercícios de memorização e {projetos.length} projetos originais para publicar no seu GitHub.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {proxima ? (
            <Link to="/trilhas/$id" params={{ id: proxima.trilha.id }} search={{ licao: proxima.licao.id }} className="rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground hover:opacity-90">
              {licoesFeitas > 0 ? `Continuar: ${proxima.licao.titulo} →` : "Começar pelo HTML →"}
            </Link>
          ) : (
            <Link to="/projetos" className="rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground hover:opacity-90">Praticar nos projetos →</Link>
          )}
          <Link to="/memorizar" className="rounded-md border px-5 py-3 font-medium hover:bg-secondary">Treinar memória</Link>
        </div>
        </div>
        {!usuario && <FormCadastro />}
      </section>

      {iniciou && (
        <section className="mb-10 rounded-xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase text-muted-foreground">Seu painel de evolução</p>
              <p className="mt-1 text-sm">
                {proxima ? <>Próximo passo sugerido: <strong>{proxima.trilha.nome} — {proxima.licao.titulo}</strong></> : <strong>Você concluiu todas as lições das 3 trilhas! 🎉</strong>}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 font-mono text-xs">
              <span className="rounded-md bg-secondary px-3 py-1.5">🔥 {ofensiva} {ofensiva === 1 ? "dia seguido" : "dias seguidos"}</span>
              <span className="rounded-md bg-secondary px-3 py-1.5">📚 {licoesFeitas}/{todasLicoes.length} lições</span>
              <span className="rounded-md bg-secondary px-3 py-1.5">⚡ {desafiosFeitos}/100 desafios</span>
              <span className="rounded-md bg-secondary px-3 py-1.5">🚀 {projetosFeitos}/100 projetos</span>
            </div>
          </div>
          {conquistas.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 border-t pt-3 text-xs">
              {conquistas.map((c) => <span key={c.id} className="rounded-full border border-success bg-success/10 px-3 py-1 font-medium">🏆 Trilha {c.nome} dominada</span>)}
            </div>
          )}
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        {trilhas.map((t, i) => {
          const ids = t.modulos.flatMap((m) => m.licoes.map((l) => l.id));
          const pct = Math.round((ids.filter((id) => feitas.includes(id)).length / ids.length) * 100);
          return (
            <Link key={t.id} to="/trilhas/$id" params={{ id: t.id }} className="group rounded-xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                <span>Etapa {i + 1}</span><span>{totalLicoes(t)} lições</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold">{t.nome}</h2>
              <p className="text-sm font-medium text-muted-foreground">{t.subtitulo}</p>
              <p className="mt-3 text-sm">{t.descricao}</p>
              <div className="mt-6 h-1.5 rounded-full bg-secondary">
                <div className={`h-full rounded-full ${corTrilha[t.id]}`} style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 font-mono text-xs text-muted-foreground">{pct}% concluído</p>
            </Link>
          );
        })}
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          ["Referência", `${htmlTags.length} tags HTML explicadas, propriedades CSS e conceitos JS.`, "/referencia"],
          ["Memorização", "Flashcards com repetição e quizzes rápidos para fixar a sintaxe.", "/memorizar"],
          ["Portfólio", "Projetos com requisitos e desafios, prontos para o GitHub.", "/projetos"],
        ].map(([t, d, to]) => (
          <Link key={t} to={to as "/referencia"} className="rounded-xl bg-secondary p-6 hover:bg-accent">
            <h3 className="font-bold">{t} →</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
