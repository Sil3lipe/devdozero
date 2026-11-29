import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { projetos, type Nivel } from "@/data/projetos";
import { useProgresso } from "@/lib/progresso";
import { corTrilha } from "@/components/Cabecalho";
import { lerLinksProjetos } from "./projetos.$slug";

export const Route = createFileRoute("/projetos/")({
  head: () => ({
    meta: [
      { title: "100 projetos de portfólio — devdozero" },
      { name: "description", content: "100 projetos de HTML, CSS e JavaScript com guia passo a passo para publicar no GitHub." },
      { property: "og:title", content: "100 projetos de portfólio — devdozero" },
      { property: "og:description", content: "Construa, publique e mostre no GitHub." },
    ],
  }),
  component: Projetos,
});

const cor: Record<string, string> = { HTML: corTrilha.html, CSS: corTrilha.css, JS: corTrilha.js };

function Projetos() {
  const { feitas } = useProgresso();
  const [nivel, setNivel] = useState<"Todos" | Nivel>("Todos");
  const [busca, setBusca] = useState("");
  const [links, setLinks] = useState<Record<string, { repo?: string; demo?: string }>>({});
  useEffect(() => setLinks(lerLinksProjetos()), []);
  const lista = projetos.filter((p) => (nivel === "Todos" || p.nivel === nivel) && (p.nome + p.resumo).toLowerCase().includes(busca.toLowerCase()));
  const publicados = projetos.filter((p) => feitas.includes("proj-" + p.slug)).length;
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">100 projetos de portfólio</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Cada projeto tem um guia passo a passo. {publicados}/100 publicados.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {(["Todos", "Iniciante", "Intermediário", "Avançado"] as const).map((n) => (
          <button key={n} onClick={() => setNivel(n)} className={`rounded-md px-3 py-1.5 text-sm ${nivel === n ? "bg-primary text-primary-foreground" : "border hover:bg-secondary"}`}>{n}</button>
        ))}
      </div>
      <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar projeto..." className="mt-3 w-full rounded-md border bg-card px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((p) => (
          <Link key={p.slug} to="/projetos/$slug" params={{ slug: p.slug }} className="flex flex-col rounded-xl border bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
              <span>#{String(p.n).padStart(3, "0")} · {p.nivel}</span>
              <span className="flex gap-1">{p.stack.map((s) => <span key={s} className={`size-2 rounded-full ${cor[s]}`} title={s} />)}</span>
            </div>
            <h2 className="mt-2 font-bold">{feitas.includes("proj-" + p.slug) && "✓ "}{p.nome}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{p.resumo}</p>
            {(links[p.slug]?.repo || links[p.slug]?.demo) && (
              <p className="mt-3 font-mono text-xs text-success">🔗 Entregue no portfólio</p>
            )}
          </Link>
        ))}
      </div>
    </main>
  );
}
