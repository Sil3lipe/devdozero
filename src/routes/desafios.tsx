import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { desafios } from "@/data/desafios";
import { useProgresso } from "@/lib/progresso";
import { corTrilha } from "@/components/Cabecalho";
import { abrirTiraDuvidas } from "@/components/TiraDuvidas";
import { Playground } from "@/components/Playground";

export const Route = createFileRoute("/desafios")({
  head: () => ({
    meta: [
      { title: "100 desafios de desenvolvimento web — devdozero" },
      { name: "description", content: "100 desafios práticos de HTML, CSS e JavaScript com dicas e passo a passo." },
      { property: "og:title", content: "100 desafios de desenvolvimento web — devdozero" },
      { property: "og:description", content: "Pratique com desafios do fácil ao difícil." },
    ],
  }),
  component: Desafios,
});

const cor = { HTML: corTrilha.html, CSS: corTrilha.css, JS: corTrilha.js };

function Desafios() {
  const { feita, alternar, feitas } = useProgresso();
  const [area, setArea] = useState<"Todas" | "HTML" | "CSS" | "JS">("Todas");
  const [nivel, setNivel] = useState<"Todos" | "Fácil" | "Médio" | "Difícil">("Todos");
  const [aberto, setAberto] = useState<number | null>(null);
  const [editorN, setEditorN] = useState<number | null>(null);
  const lista = desafios.filter((d) => (area === "Todas" || d.area === area) && (nivel === "Todos" || d.nivel === nivel));
  const total = desafios.filter((d) => feitas.includes("des-" + d.n)).length;
  const chip = (ativo: boolean) => `rounded-md px-3 py-1.5 text-sm ${ativo ? "bg-primary text-primary-foreground" : "border hover:bg-secondary"}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold">100 desafios</h1>
      <p className="mt-2 text-muted-foreground">Exercícios curtos para treinar. {total}/100 concluídos.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {(["Todas", "HTML", "CSS", "JS"] as const).map((a) => <button key={a} onClick={() => setArea(a)} className={chip(area === a)}>{a}</button>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {(["Todos", "Fácil", "Médio", "Difícil"] as const).map((a) => <button key={a} onClick={() => setNivel(a)} className={chip(nivel === a)}>{a}</button>)}
      </div>
      <ul className="mt-8 space-y-2">
        {lista.map((d) => {
          const id = "des-" + d.n;
          return (
            <li key={d.n} className="rounded-lg border bg-card">
              <button onClick={() => setAberto(aberto === d.n ? null : d.n)} className="flex w-full items-center gap-3 p-4 text-left">
                <span className={`size-2.5 shrink-0 rounded-full ${feita(id) ? "bg-success" : cor[d.area]}`} />
                <span className="font-mono text-xs text-muted-foreground">#{String(d.n).padStart(3, "0")}</span>
                <span className="flex-1 font-medium">{d.titulo}</span>
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{d.area} · {d.nivel}</span>
              </button>
              {aberto === d.n && (
                <div className="border-t p-4 text-sm">
                  <p>{d.enunciado}</p>
                  <details className="mt-3 rounded-md bg-secondary p-3">
                    <summary className="cursor-pointer font-medium">Ver dica</summary>
                    <p className="mt-2 font-mono text-xs">{d.dica}</p>
                  </details>
                  <details className="mt-2 rounded-md bg-secondary p-3">
                    <summary className="cursor-pointer font-medium">Travou? Passo a passo</summary>
                    <ol className="mt-2 list-inside list-decimal space-y-1">{d.passos.map((p) => <li key={p}>{p}</li>)}</ol>
                  </details>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => alternar(id)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${feita(id) ? "bg-success text-primary-foreground" : "border"}`}>{feita(id) ? "✓ Concluído" : "Marcar concluído"}</button>
                    <button onClick={() => setEditorN(editorN === d.n ? null : d.n)} className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">{editorN === d.n ? "Fechar editor" : "Resolver no editor ▶"}</button>
                    <button onClick={() => abrirTiraDuvidas(`${d.titulo} ${d.area}`)} className="rounded-md border px-3 py-1.5 text-xs">Perguntar ao tira-dúvidas</button>
                  </div>
                  {editorN === d.n && (
                    <Playground
                      abaInicial={d.area.toLowerCase() as "html" | "css" | "js"}
                      inicialHtml={`<!-- Desafio #${d.n}: ${d.titulo} -->\n<div id="app">\n  <h1>${d.titulo}</h1>\n</div>`}
                      inicialCss={`body {\n  font-family: system-ui, sans-serif;\n  padding: 1rem;\n}`}
                      inicialJs={d.area === "JS" ? `// Resolva "${d.titulo}" aqui e veja no Console ou na tela:\nconsole.log("Testando desafio #${d.n}");` : ""}
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
