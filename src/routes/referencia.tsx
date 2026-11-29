import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { referencias } from "@/data/referencia";
import { corTrilha } from "@/components/Cabecalho";

export const Route = createFileRoute("/referencia")({
  head: () => ({
    meta: [
      { title: "Referência de HTML, CSS e JS — devdozero" },
      { name: "description", content: "Todas as tags HTML explicadas, propriedades CSS e conceitos de JavaScript em português." },
      { property: "og:title", content: "Referência de HTML, CSS e JS — devdozero" },
      { property: "og:description", content: "Consulta rápida de tags, propriedades e conceitos." },
    ],
  }),
  component: Referencia,
});

const abas = [["html", "Tags HTML"], ["css", "Propriedades CSS"], ["js", "Conceitos JS"]] as const;

function Referencia() {
  const [aba, setAba] = useState<"html" | "css" | "js">("html");
  const [busca, setBusca] = useState("");
  const itens = referencias[aba].filter((i) => (i.nome + i.desc).toLowerCase().includes(busca.toLowerCase()));
  const grupos = [...new Set(itens.map((i) => i.grupo))];
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Referência</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {abas.map(([id, nome]) => (
          <button key={id} onClick={() => setAba(id)} className={`rounded-md px-4 py-2 text-sm font-medium ${aba === id ? "bg-primary text-primary-foreground" : "border hover:bg-secondary"}`}>
            {nome} <span className="font-mono text-xs opacity-70">{referencias[id].length}</span>
          </button>
        ))}
      </div>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar..." className="mt-4 w-full rounded-md border bg-card px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
      {grupos.map((g) => (
        <section key={g} className="mt-10">
          <h2 className="flex items-center gap-2 font-mono text-sm font-bold uppercase"><span className={`size-2 rounded-full ${corTrilha[aba]}`} />{g}</h2>
          <dl className="mt-3 grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {itens.filter((i) => i.grupo === g).map((i) => (
              <div key={i.nome} className="bg-card p-4">
                <dt className="font-mono text-sm font-bold">{i.nome}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{i.desc}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </main>
  );
}
