import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useProgresso } from "@/lib/progresso";
import { registrar } from "@/lib/seguranca";
import { excluirConta } from "@/lib/conta.functions";
import { CampoSenhaForte } from "@/components/FormCadastro";

export const Route = createFileRoute("/conta")({
  head: () => ({
    meta: [
      { title: "Minha conta e segurança — devdozero" },
      { name: "description", content: "Veja atividades da sua conta, exporte ou exclua seus dados." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Minha conta e segurança — devdozero" },
      { property: "og:description", content: "Atividade da conta e controle dos seus dados." },
    ],
  }),
  component: Conta,
});

interface Evento { id: string; tipo: string; navegador: string; suspeito: boolean; created_at: string }
const nomes: Record<string, string> = { login: "Entrou", logout: "Saiu", novo_dispositivo: "Entrou de um aparelho novo", exportou_dados: "Baixou os dados", apagou_progresso: "Apagou o progresso" };

function Conta() {
  const { usuario, feitas } = useProgresso();
  const nav = useNavigate();
  const apagar = useServerFn(excluirConta);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState("");
  const [perfil, setPerfil] = useState<{ nome: string; telefone: string }>({ nome: "", telefone: "" });
  const [msgPerfil, setMsgPerfil] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [msgSenha, setMsgSenha] = useState("");
  const [modoRec, setModoRec] = useState(false);

  useEffect(() => {
    if (window.location.search.includes("recuperar=1")) setModoRec(true);
  }, []);

  useEffect(() => {
    if (!usuario) return;
    supabase.from("eventos_seguranca").select("id,tipo,navegador,suspeito,created_at").order("created_at", { ascending: false }).limit(30)
      .then(({ data }) => setEventos(data ?? []));
    supabase.from("profiles").select("nome,telefone").maybeSingle().then(({ data }) => {
      if (data) setPerfil({ nome: data.nome ?? "", telefone: data.telefone ?? "" });
    });
  }, [usuario]);

  if (!usuario) return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Minha conta</h1>
      <p className="mt-2 text-muted-foreground">Entre para ver a atividade e os dados da sua conta.</p>
      <Link to="/entrar" className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Entrar</Link>
    </main>
  );

  const suspeitos = eventos.filter((e) => e.suspeito);

  const exportar = async () => {
    const { data: ev } = await supabase.from("eventos_seguranca").select("tipo,navegador,created_at");
    const blob = new Blob([JSON.stringify({ email: usuario.email, nome: perfil?.nome, telefone: perfil?.telefone, criado_em: usuario.created_at, progresso: feitas, atividades: ev }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meus-dados-devdozero.json"; a.click();
    await registrar(usuario.id, "exportou_dados");
  };

  const excluir = async () => {
    setErro("");
    try {
      await apagar();
      localStorage.clear();
      await supabase.auth.signOut();
      nav({ to: "/", replace: true });
    } catch { setErro("Não foi possível excluir agora. Tente novamente."); }
  };

  const salvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault(); setMsgPerfil("");
    const tel = perfil.telefone.trim();
    if (tel && !/^[0-9+() -]{10,20}$/.test(tel)) { setMsgPerfil("Telefone inválido (use DDD + número)."); return; }
    const { error } = await supabase.from("profiles").update({ nome: perfil.nome.trim().slice(0, 100), telefone: tel }).eq("id", usuario.id);
    setMsgPerfil(error ? "Não foi possível salvar os dados." : "Dados atualizados com sucesso!");
  };

  const trocarSenha = async (e: React.FormEvent) => {
    e.preventDefault(); setMsgSenha("");
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) setMsgSenha(/pwned|leaked|compromised/i.test(error.message) ? "Essa senha apareceu em vazamentos conhecidos. Escolha outra." : "Não foi possível atualizar a senha (mínimo 8 caracteres).");
    else { setNovaSenha(""); setMsgSenha("Senha atualizada com sucesso!"); }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold">Minha conta</h1>
      {perfil.nome && <p className="mt-1 text-lg">Olá, {perfil.nome}!</p>}
      <p className="mt-1 text-muted-foreground">{usuario.email}{perfil.telefone ? ` · ${perfil.telefone}` : ""}</p>

      {modoRec && (
        <div className="mt-6 rounded-lg border border-success bg-success/10 p-4 text-sm">
          <p className="font-bold">✓ Acesso recuperado com sucesso!</p>
          <p className="mt-1 text-muted-foreground">Defina sua nova senha no quadro <strong>Definir ou trocar senha</strong> logo abaixo.</p>
        </div>
      )}

      {suspeitos.length > 0 && (
        <div className="mt-6 rounded-lg border border-destructive bg-destructive/10 p-4 text-sm">
          <p className="font-bold text-destructive">⚠ Atividade incomum detectada</p>
          <p className="mt-1">Sua conta foi acessada de {suspeitos.length} aparelho(s) novo(s). Se não foi você, troque sua senha agora e saia de todos os aparelhos.</p>
          <button onClick={async () => { await supabase.auth.signOut({ scope: "global" }); nav({ to: "/entrar" }); }} className="mt-3 rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground">Sair de todos os aparelhos</button>
        </div>
      )}

      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <form onSubmit={salvarPerfil} className="rounded-lg border bg-card p-4 space-y-3">
          <h2 className="font-bold">Editar perfil</h2>
          <label className="block text-xs text-muted-foreground">Nome
            <input value={perfil.nome} maxLength={100} onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <label className="block text-xs text-muted-foreground">Telefone
            <input value={perfil.telefone} maxLength={20} placeholder="(11) 91234-5678" onChange={(e) => setPerfil({ ...perfil, telefone: e.target.value })} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground" />
          </label>
          <button className="rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">Salvar dados</button>
          {msgPerfil && <p className="text-xs text-muted-foreground">{msgPerfil}</p>}
        </form>

        <form onSubmit={trocarSenha} className="rounded-lg border bg-card p-4 space-y-3">
          <h2 className="font-bold">Definir ou trocar senha</h2>
          <p className="text-xs text-muted-foreground">Use ao recuperar acesso por e-mail ou quando quiser mudar sua senha atual.</p>
          <CampoSenhaForte valor={novaSenha} onChange={setNovaSenha} rotulo="Nova senha" />
          <button className="rounded-md border px-4 py-2 text-xs font-medium hover:bg-secondary">Atualizar senha</button>
          {msgSenha && <p className="text-xs text-muted-foreground">{msgSenha}</p>}
        </form>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Atividade recente</h2>
        <ul className="mt-3 divide-y rounded-lg border bg-card">
          {eventos.length === 0 && <li className="p-4 text-sm text-muted-foreground">Nenhuma atividade registrada ainda.</li>}
          {eventos.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span>{e.suspeito && <span className="mr-1 text-destructive">⚠</span>}{nomes[e.tipo] ?? e.tipo}<span className="block text-xs text-muted-foreground">{e.navegador}</span></span>
              <span className="font-mono text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("pt-BR")}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Seus dados (LGPD)</h2>
        <p className="mt-1 text-sm text-muted-foreground">Guardamos apenas seu e-mail, seu progresso e o registro de acessos. Nada é vendido ou compartilhado.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={exportar} className="rounded-md border px-4 py-2 text-sm hover:bg-secondary">Baixar meus dados</button>
          <Link to="/privacidade" className="rounded-md border px-4 py-2 text-sm hover:bg-secondary">Política de privacidade</Link>
          <Link to="/admin" className="rounded-md border px-4 py-2 text-sm hover:bg-secondary">Painel Admin</Link>
        </div>
        <div className="mt-6 rounded-lg border border-destructive p-4">
          <p className="font-medium">Excluir minha conta</p>
          <p className="mt-1 text-sm text-muted-foreground">Apaga definitivamente a conta, o progresso e o histórico. Digite EXCLUIR para confirmar.</p>
          <div className="mt-3 flex gap-2">
            <input value={confirmar} onChange={(e) => setConfirmar(e.target.value)} className="flex-1 rounded-md border bg-card px-3 py-2 text-sm" />
            <button disabled={confirmar !== "EXCLUIR"} onClick={excluir} className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground disabled:opacity-40">Excluir</button>
          </div>
          {erro && <p className="mt-2 text-sm text-destructive">{erro}</p>}
        </div>
      </section>
    </main>
  );
}
