import { createFileRoute, Link } from "@tanstack/react-router";
import { trilhas, totalLicoes } from "@/data/trilhas";
import { textoTrilha } from "@/components/Cabecalho";

export const Route = createFileRoute("/trilhas/")({
  head: () => ({
    meta: [
      { title: "Trilhas de aprendizagem — devdozero" },
      { name: "description", content: "Três trilhas progressivas: HTML, CSS e JavaScript, do básico ao avançado." },
      { property: "og:title", content: "Trilhas de aprendizagem — devdozero" },
      { property: "og:description", content: "HTML, CSS e JavaScript em sequência, com lições e quizzes." },
    ],
  }),
  component: Trilhas,
});

function Trilhas() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold">Trilhas</h1>
      <p className="mt-2 text-muted-foreground">Siga na ordem: estrutura → estilo → lógica.</p>
      <ol className="mt-10 space-y-8">
        {trilhas.map((t, i) => (
          <li key={t.id} className="rounded-xl border bg-card p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-bold"><span className={`font-mono ${textoTrilha[t.id]}`}>0{i + 1}</span> {t.nome}</h2>
              <span className="font-mono text-xs text-muted-foreground">{totalLicoes(t)} lições</span>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {t.modulos.map((m) => (
                <li key={m.titulo} className="text-sm"><span className="font-medium">{m.titulo}</span> <span className="text-muted-foreground">· {m.licoes.length}</span></li>
              ))}
            </ul>
            <Link to="/trilhas/$id" params={{ id: t.id }} className="mt-5 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Abrir trilha</Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
