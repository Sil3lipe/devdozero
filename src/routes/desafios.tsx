import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { desafios, type Desafio } from "@/data/desafios";
import { useProgresso } from "@/lib/progresso";
import { obterDesafioCompleto } from "@/lib/curso.functions";
import { corTrilha } from "@/components/Cabecalho";
import { abrirTiraDuvidas } from "@/components/TiraDuvidas";
import { Playground } from "@/components/Playground";

export const Route = createFileRoute("/desafios")({
  head: () => ({
    meta: [
      { title: "100 desafios de desenvolvimento web — devdozero" },
      { name: "description", content: "100 desafios práticos de HTML, CSS e JavaScript com dicas e passo a passo." },
    ],
  }),
  component: Desafios,
});

const cor = { HTML: corTrilha.html, CSS: corTrilha.css, JS: corTrilha.js };

function Desafios() {
  const { feita, alternar, feitas, usuario, liberado } = useProgresso();
  const buscarDesafio = useServerFn(obterDesafioCompleto);
  const [area, setArea] = useState<"Todas" | "HTML" | "CSS" | "JS">("Todas");
  const [nivel, setNivel] = useState<"Todos" | "Fácil" | "Médio" | "Difícil">("Todos");
  const [aberto, setAberto] = useState<number | null>(null);
  const [editorN, setEditorN] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<number, Desafio>>({});
  const lista = desafios.filter((d) => (area === "Todas" || d.area === area) && (nivel === "Todos" || d.nivel === nivel));
  const total = desafios.filter((d) => feitas.includes("des-" + d.n)).length;
  const chip = (ativo: boolean) => `rounded-md px-3 py-1.5 text-sm ${ativo ? "bg-primary text-primary-foreground" : "border hover:bg-secondary"}`;

  const abrir = async (d: Desafio) => {
    if (aberto === d.n) { setAberto(null); return; }
    setAberto(d.n);
    if (d.n > 2 && usuario && liberado && !cache[d.n]) {
      const r = await buscarDesafio({ data: { n: d.n } }).catch(() => null);
      if (r?.status === "ok") setCache((prev) => ({ ...prev, [d.n]: r.desafio }));
    }
  };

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
        {lista.map((base) => {
          const id = "des-" + base.n;
          const gratuito = base.n <= 2;
          const d = gratuito ? base : (cache[base.n] ?? base);
          const trancado = !gratuito && (!usuario || !liberado || !cache[base.n]);
          return (
            <li key={base.n} className="rounded-lg border bg-card">
              <button onClick={() => abrir(base)} className="flex w-full items-center gap-3 p-4 text-left">
                <span className={`size-2.5 shrink-0 rounded-full ${feita(id) ? "bg-success" : cor[base.area]}`} />
                <span className="font-mono text-xs text-muted-foreground">#{String(base.n).padStart(3, "0")}</span>
                <span className="flex-1 font-medium">{base.titulo}</span>
                {!liberado && !gratuito && <span className="text-xs opacity-60">🔒</span>}
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{base.area} · {base.nivel}</span>
              </button>
              {aberto === base.n && (
                <div className="border-t p-4 text-sm">
                  {trancado ? (
                    <div className="py-3 text-center">
                      <p className="font-bold">🔒 Desafio exclusivo do Curso Completo</p>
                      <Link to={usuario ? "/assinar" : "/entrar"} className="mt-3 inline-block rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">
                        {usuario ? "Liberar Curso Completo →" : "Entrar para desbloquear →"}
                      </Link>
                    </div>
                  ) : (
                    <>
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
                    </>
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
