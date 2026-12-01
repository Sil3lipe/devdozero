import { useEffect, useId, useRef, useState } from "react";

interface Props {
  inicialHtml?: string;
  inicialCss?: string;
  inicialJs?: string;
  abaInicial?: "html" | "css" | "js";
}

export function Playground({
  inicialHtml = "<h1>Olá, mundo!</h1>\n<p>Edite o código e veja o resultado ao lado.</p>",
  inicialCss = "body {\n  font-family: system-ui, sans-serif;\n  padding: 1rem;\n}",
  inicialJs = "",
  abaInicial = "html",
}: Props) {
  const uid = useId();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [aba, setAba] = useState<"html" | "css" | "js">(abaInicial);
  const [html, setHtml] = useState(inicialHtml);
  const [css, setCss] = useState(inicialCss);
  const [js, setJs] = useState(inicialJs);
  const [logs, setLogs] = useState<{ tipo: string; msg: string }[]>([]);
  const [srcDoc, setSrcDoc] = useState("");

  const montarDoc = (h: string, c: string, j: string) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>${c}</style></head><body>${h}
<script>
(function(){
  const id = ${JSON.stringify(uid)};
  const enviar = (tipo, args) => parent.postMessage({ source: "devdozero-pg", id, tipo, msg: args.map(x => typeof x === "object" ? JSON.stringify(x) : String(x)).join(" ") }, "*");
  console.log = (...a) => enviar("log", a);
  console.warn = (...a) => enviar("aviso", a);
  console.error = (...a) => enviar("erro", a);
  window.onerror = (m) => enviar("erro", [m]);
  try { ${j.replace(/<\/script/gi, "<\\/script")}\n } catch (e) { enviar("erro", [e && e.message ? e.message : String(e)]); }
})();
<\/script></body></html>`;

  const executar = () => {
    setLogs([]);
    setSrcDoc(montarDoc(html, css, js));
  };

  useEffect(() => {
    const t = setTimeout(executar, 450);
    return () => clearTimeout(t);
  }, [html, css, js]);

  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.source === iframeRef.current?.contentWindow && e.data?.source === "devdozero-pg" && e.data?.id === uid) {
        setLogs((prev) => [...prev.slice(-19), { tipo: String(e.data.tipo), msg: String(e.data.msg ?? "").slice(0, 500) }]);
      }
    };
    window.addEventListener("message", ouvir);
    return () => window.removeEventListener("message", ouvir);
  }, [uid]);

  const resetar = () => {
    setHtml(inicialHtml);
    setCss(inicialCss);
    setJs(inicialJs);
  };

  const valor = aba === "html" ? html : aba === "css" ? css : js;
  const alterar = (v: string) => (aba === "html" ? setHtml(v) : aba === "css" ? setCss(v) : setJs(v));

  return (
    <div className="mt-4 overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-secondary/50 px-3 py-2">
        <div className="flex gap-1">
          {(["html", "css", "js"] as const).map((k) => (
            <button key={k} type="button" onClick={() => setAba(k)}
              className={`rounded-md px-3 py-1 font-mono text-xs uppercase ${aba === k ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}>
              {k}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={resetar} className="rounded-md border bg-background px-2.5 py-1 text-xs hover:bg-secondary">Resetar</button>
          <button type="button" onClick={executar} className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">Executar ▶</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2">
        <textarea
          value={valor}
          onChange={(e) => alterar(e.target.value)}
          spellCheck={false}
          aria-label={`Editor ${aba.toUpperCase()}`}
          className="min-h-56 w-full resize-y border-b bg-code p-3 font-mono text-xs leading-relaxed text-code-foreground outline-none lg:border-r lg:border-b-0"
        />
        <div className="flex min-h-56 flex-col bg-white text-black">
          <iframe
            ref={iframeRef}
            title="Resultado do código"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="min-h-40 w-full flex-1 border-0 bg-white"
          />
          <div className="max-h-28 overflow-y-auto border-t bg-code px-3 py-2 font-mono text-xs text-code-foreground">
            <p className="text-[10px] uppercase opacity-60">Console</p>
            {logs.length === 0 ? (
              <p className="opacity-50">Sem saídas no console.</p>
            ) : (
              logs.map((l, i) => (
                <p key={i} className={l.tipo === "erro" ? "text-destructive" : ""}>&gt; {l.msg}</p>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
