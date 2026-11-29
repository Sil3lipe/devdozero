import { useEffect, useRef, useState } from "react";

interface Resposta { id: number; titulo: string; link: string; corpo: string; votos: number; aceita: boolean; site: string }

const API = "https://api.stackexchange.com/2.3";

async function buscar(q: string, site: string): Promise<Resposta[]> {
  const r = await fetch(`${API}/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(q)}&site=${site}&answers=1&pagesize=5&filter=default`);
  const d = await r.json();
  const qs: { question_id: number; title: string; link: string }[] = d.items ?? [];
  if (!qs.length) return [];
  const ids = qs.map((x) => x.question_id).join(";");
  const ra = await fetch(`${API}/questions/${ids}/answers?order=desc&sort=votes&site=${site}&filter=withbody&pagesize=30`);
  const da = await ra.json();
  const melhor = new Map<number, { body: string; score: number; is_accepted: boolean }>();
  for (const a of da.items ?? []) {
    const atual = melhor.get(a.question_id);
    if (!atual || (a.is_accepted && !atual.is_accepted) || (a.is_accepted === atual.is_accepted && a.score > atual.score)) melhor.set(a.question_id, a);
  }
  return qs.filter((x) => melhor.has(x.question_id)).map((x) => {
    const a = melhor.get(x.question_id)!;
    return { id: x.question_id, titulo: decodificar(x.title), link: x.link, corpo: a.body, votos: a.score, aceita: a.is_accepted, site };
  });
}

function decodificar(s: string) {
  const t = document.createElement("textarea"); t.innerHTML = s; return t.value;
}

// Remove scripts/handlers do HTML vindo do fórum antes de exibir
function limpar(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,iframe,style,object,embed").forEach((e) => e.remove());
  doc.querySelectorAll("*").forEach((el) => [...el.attributes].forEach((a) => {
    if (a.name.startsWith("on") || ((a.name === "href" || a.name === "src") && /^\s*(javascript|data|vbscript):/i.test(a.value))) el.removeAttribute(a.name);
  }));
  doc.querySelectorAll("a").forEach((a) => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
  return doc.body.innerHTML;
}

export function abrirTiraDuvidas(pergunta: string) {
  window.dispatchEvent(new CustomEvent("tira-duvidas", { detail: pergunta }));
}

export function TiraDuvidas() {
  const [aberto, setAberto] = useState(false);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Resposta[]>([]);
  const [estado, setEstado] = useState<"ocioso" | "buscando" | "vazio" | "erro">("ocioso");
  const [aberta, setAberta] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const h = (e: Event) => { setAberto(true); setQ((e as CustomEvent<string>).detail); };
    window.addEventListener("tira-duvidas", h);
    return () => window.removeEventListener("tira-duvidas", h);
  }, []);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 4) { setRes([]); setEstado("ocioso"); return; }
    timer.current = setTimeout(async () => {
      setEstado("buscando");
      try {
        let r = await buscar(q, "pt.stackoverflow");
        if (r.length < 2) r = [...r, ...(await buscar(q, "stackoverflow"))];
        setRes(r); setAberta(r[0]?.id ?? null); setEstado(r.length ? "ocioso" : "vazio");
      } catch { setEstado("erro"); }
    }, 700);
  }, [q]);

  const google = `https://www.google.com/search?q=${encodeURIComponent(q + " html css javascript")}`;

  return (
    <>
      <button onClick={() => setAberto(true)} aria-label="Abrir tira-dúvidas"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-lg hover:opacity-90">
        <span className="font-mono">?</span> Tira-dúvidas
      </button>
      {aberto && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 sm:items-center" onClick={() => setAberto(false)}>
          <div onClick={(e) => e.stopPropagation()} className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-t-2xl bg-card shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="font-bold">Tira-dúvidas</h2>
              <button onClick={() => setAberto(false)} aria-label="Fechar" className="rounded-md px-2 py-1 hover:bg-secondary">✕</button>
            </div>
            <div className="p-4">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: como centralizar uma div"
                className="w-full rounded-md border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <a href={google} target="_blank" rel="noopener" className="rounded-md border px-3 py-1.5 hover:bg-secondary">Pesquisar no Google ↗</a>
                <a href={`https://developer.mozilla.org/pt-BR/search?q=${encodeURIComponent(q)}`} target="_blank" rel="noopener" className="rounded-md border px-3 py-1.5 hover:bg-secondary">Ver no MDN ↗</a>
              </div>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
              {estado === "ocioso" && !res.length && <p className="text-sm text-muted-foreground">Digite sua dúvida — as respostas mais votadas do Stack Overflow aparecem enquanto você escreve.</p>}
              {estado === "buscando" && <p className="text-sm text-muted-foreground">Buscando respostas nos fóruns…</p>}
              {estado === "vazio" && <p className="text-sm text-muted-foreground">Nada encontrado. Tente com outras palavras ou pesquise no Google.</p>}
              {estado === "erro" && <p className="text-sm text-destructive">Não foi possível buscar agora (limite diário do fórum pode ter sido atingido). Use o botão do Google.</p>}
              {res.map((r) => (
                <div key={r.site + r.id} className="rounded-lg border">
                  <button onClick={() => setAberta(aberta === r.id ? null : r.id)} className="flex w-full items-start justify-between gap-3 p-3 text-left">
                    <span className="text-sm font-medium">{r.titulo}</span>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{r.aceita ? "✓ " : ""}{r.votos}▲</span>
                  </button>
                  {aberta === r.id && (
                    <div className="border-t p-3">
                      <div className="resposta-forum text-sm" dangerouslySetInnerHTML={{ __html: limpar(r.corpo) }} />
                      <a href={r.link} target="_blank" rel="noopener" className="mt-3 inline-block text-xs underline">
                        Ver discussão completa em {r.site === "stackoverflow" ? "Stack Overflow" : "Stack Overflow em Português"} ↗
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
