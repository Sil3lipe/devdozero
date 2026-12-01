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

// Sanitizador por allowlist estrita: reconstrói apenas nós seguros (imune a mXSS e javascript:)
const TAGS_SEGURAS = new Set(["P", "PRE", "CODE", "UL", "OL", "LI", "STRONG", "EM", "B", "I", "BR", "BLOCKQUOTE", "H1", "H2", "H3", "H4", "A"]);

function urlHttpsSegura(raw: string, apenasStack = false): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:") return null;
    if (apenasStack && !/(^|\.)stackoverflow\.com$/i.test(u.hostname) && !/(^|\.)stackexchange\.com$/i.test(u.hostname)) return null;
    return u.href;
  } catch {
    return null;
  }
}

function clonarLimpo(origem: Node, docSaida: Document): Node | null {
  if (origem.nodeType === Node.TEXT_NODE) return docSaida.createTextNode(origem.textContent ?? "");
  if (origem.nodeType !== Node.ELEMENT_NODE) return null;
  const el = origem as Element;
  const tag = el.tagName.toUpperCase();
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "IFRAME" || tag === "OBJECT" || tag === "EMBED" || tag === "SVG" || tag === "MATH") return null;
  const destino = TAGS_SEGURAS.has(tag) ? docSaida.createElement(tag.toLowerCase()) : docSaida.createDocumentFragment();
  if (destino instanceof HTMLAnchorElement) {
    const href = urlHttpsSegura(el.getAttribute("href") ?? "");
    if (href) {
      destino.setAttribute("href", href);
      destino.setAttribute("target", "_blank");
      destino.setAttribute("rel", "noopener noreferrer");
    }
  }
  el.childNodes.forEach((filho) => {
    const limpo = clonarLimpo(filho, docSaida);
    if (limpo) destino.appendChild(limpo);
  });
  return destino;
}

function limpar(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const saida = document.implementation.createHTMLDocument("");
  doc.body.childNodes.forEach((n) => {
    const limpo = clonarLimpo(n, saida);
    if (limpo) saida.body.appendChild(limpo);
  });
  return saida.body.innerHTML;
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
                      {urlHttpsSegura(r.link, true) && (
                        <a href={urlHttpsSegura(r.link, true)!} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs underline">
                          Ver discussão completa em {r.site === "stackoverflow" ? "Stack Overflow" : "Stack Overflow em Português"} ↗
                        </a>
                      )}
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
