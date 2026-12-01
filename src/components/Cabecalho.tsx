import { Link } from "@tanstack/react-router";
import { useProgresso, sair } from "@/lib/progresso";
import { useEffect, useState } from "react";

function BotaoTema() {
  const [escuro, setEscuro] = useState(false);
  useEffect(() => setEscuro(document.documentElement.classList.contains("dark")), []);
  const trocar = () => {
    const novo = !escuro;
    document.documentElement.classList.toggle("dark", novo);
    localStorage.setItem("devdozero:tema", novo ? "escuro" : "claro");
    setEscuro(novo);
  };
  return (
    <button onClick={trocar} aria-label={escuro ? "Usar tema claro" : "Usar tema escuro"} title={escuro ? "Tema claro" : "Tema escuro"}
      className="rounded-md border px-2.5 py-1.5 text-sm hover:bg-secondary">{escuro ? "☀" : "☾"}</button>
  );
}

const links = [
  { to: "/trilhas", label: "Trilhas" },
  { to: "/referencia", label: "Referência" },
  { to: "/desafios", label: "Desafios" },
  { to: "/memorizar", label: "Memorizar" },
  { to: "/projetos", label: "Projetos" },
] as const;

export function Cabecalho() {
  const { usuario, liberado } = useProgresso();
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="font-mono text-sm font-bold">
          <span className="text-html">&lt;</span>dev<span className="text-css">do</span>zero<span className="text-js">/&gt;</span>
        </Link>
        <nav className="-mx-1 flex max-w-full gap-1 overflow-x-auto text-sm">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary !text-foreground font-medium" }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="flex items-center gap-1">
        {!liberado && <Link to="/assinar" className="rounded-md border border-js bg-js/15 px-2.5 py-1.5 text-xs font-bold hover:bg-js/25">Curso Completo</Link>}
        <BotaoTema />
        {usuario ? (
          <span className="flex gap-1">
            <Link to="/conta" className="rounded-md border px-3 py-1.5 text-sm hover:bg-secondary">Conta</Link>
            <button onClick={() => sair()} className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-secondary">Sair</button>
          </span>
        ) : (
          <Link to="/entrar" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">Entrar</Link>
        )}
        </span>
      </div>
    </header>
  );
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-code p-4 text-xs leading-relaxed text-code-foreground sm:text-sm"><code>{code}</code></pre>
  );
}

export const corTrilha = { html: "bg-html", css: "bg-css", js: "bg-js" } as const;
export const textoTrilha = { html: "text-html", css: "text-css", js: "text-js" } as const;
