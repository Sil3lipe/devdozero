import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { referencias, type Item } from "@/data/referencia";
import { useProgresso } from "@/lib/progresso";

export const Route = createFileRoute("/memorizar")({
  head: () => ({
    meta: [
      { title: "Memorização: flashcards e quiz — devdozero" },
      { name: "description", content: "Flashcards e quizzes de múltipla escolha para memorizar tags HTML, propriedades CSS e conceitos JS." },
      { property: "og:title", content: "Memorização: flashcards e quiz — devdozero" },
      { property: "og:description", content: "Treine a memória com repetição espaçada simples." },
    ],
  }),
  component: Memorizar,
});

type Deck = "html" | "css" | "js";
const embaralhar = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

function Memorizar() {
  const { liberado, usuario } = useProgresso();
  const [deck, setDeck] = useState<Deck>("html");
  const [modo, setModo] = useState<"cards" | "quiz">("cards");
  const baseItens = liberado ? referencias[deck] : referencias[deck].slice(0, 5);
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl font-bold">Memorizar</h1>
      <p className="mt-2 text-muted-foreground">Repita até virar reflexo. Cartas que você erra voltam mais cedo.</p>
      {!liberado && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3 text-xs">
          <span>🔒 Modo demonstração (5 cartões por deck). Desbloqueie todos os {referencias[deck].length} cartões!</span>
          <Link to={usuario ? "/assinar" : "/entrar"} className="rounded bg-primary px-3 py-1.5 font-medium text-primary-foreground">Liberar tudo →</Link>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        {(["html", "css", "js"] as Deck[]).map((d) => (
          <button key={d} onClick={() => setDeck(d)} className={`rounded-md px-4 py-2 font-mono text-sm uppercase ${deck === d ? "bg-primary text-primary-foreground" : "border"}`}>{d}</button>
        ))}
        <span className="mx-1 w-px bg-border" />
        <button onClick={() => setModo("cards")} className={`rounded-md px-4 py-2 text-sm ${modo === "cards" ? "bg-secondary font-medium" : ""}`}>Flashcards</button>
        <button onClick={() => setModo("quiz")} className={`rounded-md px-4 py-2 text-sm ${modo === "quiz" ? "bg-secondary font-medium" : ""}`}>Quiz</button>
      </div>
      {modo === "cards" ? <Flashcards key={deck + String(liberado)} deck={deck} itens={baseItens} /> : <Quiz key={deck + String(liberado)} itens={baseItens} />}
    </main>
  );
}

interface CardItem extends Item { cid: string }

function Flashcards({ deck, itens }: { deck: Deck; itens: Item[] }) {
  const { feita, alternar, feitas } = useProgresso();
  const todos = useMemo<CardItem[]>(() => itens.map((it, i) => ({ ...it, cid: `card-${deck}-${i}` })), [deck, itens]);
  const dominadas = todos.filter((c) => feitas.includes(c.cid)).length;
  const montarFila = (revisarTudo = false) => {
    const pendentes = revisarTudo ? todos : todos.filter((c) => !feitas.includes(c.cid));
    return embaralhar(pendentes);
  };
  const [fila, setFila] = useState<CardItem[]>(() => montarFila());
  const [virada, setVirada] = useState(false);
  useEffect(() => setFila(montarFila()), [deck]);
  const atual = fila[0];
  const responder = (sabia: boolean) => {
    setVirada(false);
    if (sabia && atual && !feita(atual.cid)) alternar(atual.cid);
    setFila(([c, ...resto]) => {
      if (sabia) return resto;
      const pos = Math.min(3, resto.length);
      return [...resto.slice(0, pos), c!, ...resto.slice(pos)];
    });
  };
  const limparDeck = () => {
    todos.forEach((c) => { if (feita(c.cid)) alternar(c.cid); });
    setFila(embaralhar(todos));
  };
  if (!atual) return (
    <div className="mt-10 rounded-xl border bg-card p-10 text-center">
      <p className="text-2xl font-bold">Deck dominado! 🎉</p>
      <p className="mt-1 text-sm text-muted-foreground">{dominadas}/{todos.length} cartões memorizados neste deck.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button onClick={() => setFila(montarFila(true))} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Revisar todos mesmo assim</button>
        {dominadas > 0 && <button onClick={limparDeck} className="rounded-md border px-4 py-2 text-sm hover:bg-secondary">Zerar progresso do deck</button>}
      </div>
    </div>
  );
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
        <span>{dominadas}/{todos.length} dominadas · {fila.length} na fila</span>
        {dominadas > 0 && <button onClick={limparDeck} className="underline hover:text-foreground">zerar deck</button>}
      </div>
      <button onClick={() => setVirada((v) => !v)} className="mt-3 flex min-h-56 w-full flex-col items-center justify-center rounded-xl border bg-card p-8 text-center shadow-sm transition hover:shadow-md">
        {!virada ? (
          <>
            <p className="text-sm text-muted-foreground">O que faz?</p>
            <p className="mt-2 font-mono text-3xl font-bold">{atual.nome}</p>
            <p className="mt-6 text-xs text-muted-foreground">toque para virar</p>
          </>
        ) : (
          <>
            <p className="font-mono text-sm text-muted-foreground">{atual.nome} · {atual.grupo}</p>
            <p className="mt-3 text-xl">{atual.desc}</p>
          </>
        )}
      </button>
      {virada && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button onClick={() => responder(false)} className="rounded-md border border-destructive py-3 text-sm font-medium text-destructive">Não lembrava</button>
          <button onClick={() => responder(true)} className="rounded-md bg-success py-3 text-sm font-medium text-primary-foreground">Sabia!</button>
        </div>
      )}
    </div>
  );
}

function Quiz({ itens }: { itens: Item[] }) {
  const [rodada, setRodada] = useState(0);
  const [pontos, setPontos] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [seed, setSeed] = useState(0);
  const perguntas = useMemo(() => embaralhar(itens).slice(0, 10).map((c) => ({
    c, opcoes: embaralhar([c, ...embaralhar(itens.filter((x) => x.nome !== c.nome)).slice(0, 3)]),
  })), [itens, seed]);
  if (rodada >= perguntas.length) return (
    <div className="mt-10 rounded-xl border bg-card p-10 text-center">
      <p className="text-5xl font-bold">{pontos}/{perguntas.length}</p>
      <p className="mt-2 text-muted-foreground">{pontos >= 8 ? "Excelente memória!" : "Continue treinando nos flashcards."}</p>
      <button onClick={() => { setRodada(0); setPontos(0); setSeed((s) => s + 1); }} className="mt-4 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Jogar de novo</button>
    </div>
  );
  const p = perguntas[rodada]!;
  return (
    <div className="mt-8">
      <p className="font-mono text-xs text-muted-foreground">Pergunta {rodada + 1}/{perguntas.length} · {pontos} pontos</p>
      <div className="mt-3 rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Qual item corresponde a:</p>
        <p className="mt-2 text-lg font-medium">{p.c.desc}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {p.opcoes.map((o) => {
          const est = escolha === null ? "hover:bg-secondary" : o.nome === p.c.nome ? "border-success bg-success/10" : o.nome === escolha ? "border-destructive bg-destructive/10" : "opacity-50";
          return (
            <button key={o.nome} disabled={escolha !== null} onClick={() => { setEscolha(o.nome); if (o.nome === p.c.nome) setPontos((x) => x + 1); }}
              className={`rounded-md border p-3 font-mono text-sm ${est}`}>{o.nome}</button>
          );
        })}
      </div>
      {escolha !== null && <button onClick={() => { setEscolha(null); setRodada((r) => r + 1); }} className="mt-4 w-full rounded-md bg-primary py-3 text-sm text-primary-foreground">Próxima →</button>}
    </div>
  );
}
