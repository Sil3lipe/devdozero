import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useProgresso } from "@/lib/progresso";
import { definirAcessoAluno, obterDadosAdmin } from "@/lib/admin.functions";
import { trilhas, totalLicoes } from "@/data/trilhas";
import { desafios } from "@/data/desafios";
import { projetos } from "@/data/projetos";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel Admin — devdozero" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type RespostaAdmin = Awaited<ReturnType<typeof obterDadosAdmin>>;

function AdminPage() {
  const { usuario } = useProgresso();
  const buscar = useServerFn(obterDadosAdmin);
  const alterarAcesso = useServerFn(definirAcessoAluno);
  const [dados, setDados] = useState<RespostaAdmin | null>(null);
  const [carregando, setCarregando] = useState(false);

  const recarregar = () => {
    setCarregando(true);
    buscar().then(setDados).catch(() => setDados(null)).finally(() => setCarregando(false));
  };

  useEffect(() => {
    if (!usuario) return;
    recarregar();
  }, [usuario]);

  if (!usuario) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">Painel Admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">Entre com sua conta de administrador para acessar.</p>
        <Link to="/entrar" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Ir para login</Link>
      </main>
    );
  }

  const totalAulas = trilhas.reduce((s, t) => s + totalLicoes(t), 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-4xl font-bold">Painel Admin</h1>
        <span className="font-mono text-xs text-muted-foreground">{usuario.email}</span>
      </div>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="font-mono text-xs uppercase text-muted-foreground">Catálogo publicado</p>
          <p className="mt-1 text-2xl font-bold">{totalAulas} lições</p>
          <p className="text-xs text-muted-foreground">{desafios.length} desafios · {projetos.length} projetos</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="font-mono text-xs uppercase text-muted-foreground">Alunos cadastrados</p>
          <p className="mt-1 text-2xl font-bold">{dados?.status === "ok" ? dados.totalUsuarios : "—"}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="font-mono text-xs uppercase text-muted-foreground">Itens concluídos na nuvem</p>
          <p className="mt-1 text-2xl font-bold">{dados?.status === "ok" ? dados.totalProgresso : "—"}</p>
        </div>
      </section>

      {carregando && <p className="mt-8 text-sm text-muted-foreground">Verificando credenciais de administrador...</p>}

      {dados?.status === "negado" && (
        <div className="mt-8 rounded-xl border border-destructive bg-destructive/10 p-5 text-sm">
          <p className="font-bold text-destructive">Acesso restrito ao administrador</p>
          <p className="mt-1">Esta conta não possui permissão administrativa.</p>
        </div>
      )}

      {dados?.status === "pendente_servidor" && (
        <div className="mt-8 rounded-xl border bg-card p-5 text-sm">
          <p className="font-bold">Leitura administrativa pendente</p>
          <p className="mt-1 text-muted-foreground">Sua permissão de administrador foi validada, mas a chave privada de leitura global ainda não está configurada no ambiente do servidor.</p>
        </div>
      )}

      {dados?.status === "ok" && (
        <>
          <section className="mt-10">
            <h2 className="text-xl font-bold">Últimos cadastros ({dados.perfis.length})</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-secondary/50 font-mono text-xs uppercase">
                  <tr><th className="p-3">Nome</th><th className="p-3">E-mail</th><th className="p-3">Telefone</th><th className="p-3">Curso</th><th className="p-3">Cadastro</th></tr>
                </thead>
                <tbody className="divide-y">
                  {dados.perfis.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-medium">{p.nome || "—"}</td>
                      <td className="p-3">{p.email}</td>
                      <td className="p-3 font-mono text-xs">{p.telefone || "—"}</td>
                      <td className="p-3">
                        <button onClick={async () => { await alterarAcesso({ data: { userId: p.id, premium: !p.premium } }); recarregar(); }}
                          className={`rounded px-2.5 py-1 text-xs font-medium ${p.premium ? "bg-success text-primary-foreground" : "border hover:bg-secondary"}`}>
                          {p.premium ? "✓ Liberado" : "Liberar"}
                        </button>
                      </td>
                      <td className="p-3 font-mono text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString("pt-BR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {dados.alertas.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold">Alertas de segurança recentes ({dados.alertas.length})</h2>
              <ul className="mt-3 divide-y rounded-xl border bg-card text-sm">
                {dados.alertas.map((a) => (
                  <li key={a.id} className="flex items-center justify-between p-3">
                    <span>⚠ {a.tipo} · <span className="text-muted-foreground">{a.navegador}</span></span>
                    <span className="font-mono text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString("pt-BR")}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}
