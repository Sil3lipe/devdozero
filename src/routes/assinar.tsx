import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useProgresso } from "@/lib/progresso";
import { iniciarCheckoutStripe } from "@/lib/curso.functions";

export const Route = createFileRoute("/assinar")({
  head: () => ({
    meta: [
      { title: "Acesso Completo — devdozero" },
      { name: "description", content: "Desbloqueie todas as 44 lições, 100 desafios e 100 projetos guiados de portfólio." },
    ],
  }),
  component: AssinarPage,
});

function AssinarPage() {
  const { usuario, liberado } = useProgresso();
  const checkout = useServerFn(iniciarCheckoutStripe);
  const [carregando, setCarregando] = useState(false);
  const [modoManual, setModoManual] = useState(false);
  const [erro, setErro] = useState("");

  const comprar = async () => {
    setCarregando(true); setErro("");
    try {
      const r = await checkout();
      if (r.status === "redirect") window.location.assign(r.url);
      else setModoManual(true);
    } catch {
      setErro("Não foi possível iniciar o checkout agora. Tente novamente em instantes.");
    }
    setCarregando(false);
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <p className="font-mono text-xs uppercase text-muted-foreground">// acesso vitalício</p>
      <h1 className="mt-2 text-4xl font-bold">Curso Completo devdozero</h1>
      <p className="mt-3 text-muted-foreground">Desbloqueie toda a plataforma para ir do primeiro código até publicar seus projetos reais no GitHub.</p>

      <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-4">
          <div>
            <h2 className="text-xl font-bold">Passe Completo</h2>
            <p className="text-xs text-muted-foreground">Pagamento único · sem mensalidade</p>
          </div>
          <p className="text-3xl font-bold">R$ 97<span className="text-sm font-normal text-muted-foreground">,00</span></p>
        </div>

        <ul className="mt-5 space-y-2 text-sm">
          <li>✓ Todas as <strong>44 lições</strong> de HTML, CSS e JavaScript com Playground ao vivo</li>
          <li>✓ Todos os <strong>100 desafios práticos</strong> com dicas e passo a passo</li>
          <li>✓ Todos os <strong>100 projetos guiados</strong> para montar seu portfólio no GitHub</li>
          <li>✓ Flashcards com repetição persistente e sincronização na nuvem</li>
        </ul>

        <div className="mt-6">
          {liberado ? (
            <div className="rounded-lg border border-success bg-success/10 p-4 text-sm">
              <p className="font-bold">✓ Seu acesso completo já está liberado!</p>
              <Link to="/trilhas" className="mt-2 inline-block underline">Ir para as trilhas →</Link>
            </div>
          ) : !usuario ? (
            <Link to="/entrar" className="block w-full rounded-md bg-primary py-3 text-center text-sm font-medium text-primary-foreground">
              Entre ou crie sua conta para liberar o curso →
            </Link>
          ) : (
            <button onClick={comprar} disabled={carregando} className="w-full rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60">
              {carregando ? "Preparando pagamento seguro..." : "Desbloquear acesso completo — R$ 97,00"}
            </button>
          )}
          {erro && <p className="mt-3 text-sm text-destructive">{erro}</p>}
          {modoManual && usuario && (
            <div className="mt-4 rounded-lg border bg-secondary p-4 text-xs space-y-1.5">
              <p className="font-bold text-sm">Pagamento via Pix / Ativação</p>
              <p>Conta vinculada: <strong>{usuario.email}</strong>. Após a confirmação do pagamento pelo provedor, o seu acesso completo é ativado diretamente na sua conta.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
