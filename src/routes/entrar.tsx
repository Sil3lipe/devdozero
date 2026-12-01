import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useProgresso } from "@/lib/progresso";
import "@lovable.dev/cloud-auth-js/styles.css";
import { bloqueadoAte, falhaLogin, limparFalhas } from "@/lib/seguranca";
import { CampoSenhaForte } from "@/components/FormCadastro";

export const Route = createFileRoute("/entrar")({
  head: () => ({
    meta: [
      { title: "Entrar — devdozero" },
      { name: "description", content: "Entre para salvar seu progresso e continuar de qualquer dispositivo." },
      { property: "og:title", content: "Entrar — devdozero" },
      { property: "og:description", content: "Salve seu progresso na nuvem." },
    ],
  }),
  component: Entrar,
});

function Entrar() {
  const nav = useNavigate();
  const { usuario } = useProgresso();
  const [modo, setModo] = useState<"entrar" | "criar" | "recuperar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verLogin, setVerLogin] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [espera, setEspera] = useState(0);
  const [enviouRec, setEnviouRec] = useState(false);
  const [codigoRec, setCodigoRec] = useState("");

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  if (usuario) {
    return (
      <main className="mx-auto max-w-sm px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">Você já entrou</h1>
        <p className="mt-2 text-sm text-muted-foreground">{usuario.email}</p>
        <button onClick={() => nav({ to: "/" })} className="mt-6 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Continuar estudando</button>
      </main>
    );
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault(); setCarregando(true); setMsg(null);
    if (modo === "recuperar") {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
      if (error) {
        const m = error.message;
        setMsg({
          tipo: "erro",
          texto: /rate|seconds|limit|over_email/i.test(m)
            ? "Limite temporário de envio de e-mail atingido no servidor. Aguarde alguns minutos ou configure o SMTP próprio."
            : "Não foi possível enviar o e-mail agora. Confira o endereço e tente novamente.",
        });
      } else {
        setEnviouRec(true);
        setEspera(60);
        setMsg({ tipo: "ok", texto: "Solicitação enviada! Confira sua caixa de entrada e a pasta Spam/Promoções. Ao clicar no link, você irá direto para definir a nova senha." });
      }
    } else if (modo === "entrar") {
      const ate = bloqueadoAte();
      if (ate > Date.now()) {
        setMsg({ tipo: "erro", texto: `Muitas tentativas. Por segurança, tente de novo em ${Math.ceil((ate - Date.now()) / 60000)} min.` });
        setCarregando(false); return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (error) { falhaLogin(); setMsg({ tipo: "erro", texto: "E-mail ou senha incorretos (ou e-mail ainda não confirmado)." }); }
      else { limparFalhas(); nav({ to: "/" }); }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password: senha, options: { emailRedirectTo: window.location.origin } });
      if (error) {
        const m = error.message;
        setMsg({
          tipo: "erro",
          texto: /pwned|leaked|compromised/i.test(m)
            ? "Essa senha apareceu em vazamentos conhecidos. Clique em 'Gerar senha forte'."
            : /security purposes|rate|seconds|limit/i.test(m)
              ? "O link já foi enviado! Confira a caixa de entrada (e o Spam) do seu e-mail, ou aguarde 1 minuto para pedir outro."
              : /already|registered/i.test(m)
                ? "Esse e-mail já possui conta! Mude para a aba 'Entrar' no topo."
                : m,
        });
      } else if (data.session) {
        nav({ to: "/" });
      } else {
        setMsg({ tipo: "ok", texto: "Conta criada! Confira seu Gmail (inclusive a pasta Spam/Promoções) e clique no link de confirmação." });
      }
    }
    setCarregando(false);
  };

  const social = async (p: "google" | "lovable") => {
    const r = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin });
    if (r.error) { setMsg({ tipo: "erro", texto: "Não foi possível entrar agora. Tente de novo." }); return; }
    if (r.redirected) return;
    nav({ to: "/" });
  };

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      {modo !== "recuperar" && (
        <div className="mb-6 grid grid-cols-2 rounded-lg border bg-secondary/50 p-1 text-sm">
          <button type="button" onClick={() => { setModo("entrar"); setMsg(null); }} className={`rounded-md py-2 font-medium ${modo === "entrar" ? "bg-card shadow-sm" : "text-muted-foreground"}`}>Entrar</button>
          <button type="button" onClick={() => { setModo("criar"); setMsg(null); }} className={`rounded-md py-2 font-medium ${modo === "criar" ? "bg-card shadow-sm" : "text-muted-foreground"}`}>Criar conta</button>
        </div>
      )}

      <h1 className="text-3xl font-bold">{modo === "entrar" ? "Entrar" : modo === "criar" ? "Criar conta" : "Recuperar senha"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {modo === "recuperar" ? "Informe seu e-mail para receber o link de redefinição." : "Salve lições, desafios e etapas dos projetos e continue em qualquer dispositivo."}
      </p>

      {modo !== "recuperar" && (
        <>
          <div className="mt-6 space-y-2">
            <button type="button" onClick={() => social("google")} className="w-full rounded-md border bg-card py-2.5 text-sm font-medium hover:bg-secondary">Continuar com Google</button>
            <button type="button" onClick={() => social("lovable")} className="lovable-auth-button w-full">Continue with Lovable</button>
          </div>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou com e-mail<span className="h-px flex-1 bg-border" /></div>
        </>
      )}

      <form onSubmit={enviar} className="mt-6 space-y-3">
        <div>
          <label htmlFor="login-email" className="block text-sm">E-mail</label>
          <input id="login-email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border bg-card px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring" />
        </div>

        {modo === "entrar" && (
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="login-senha">Senha</label>
              <button type="button" onClick={() => { setModo("recuperar"); setMsg(null); }} className="text-xs text-muted-foreground underline hover:text-foreground">Esqueci minha senha</button>
            </div>
            <div className="mt-1 flex gap-1.5">
              <input id="login-senha" name="password" type={verLogin ? "text" : "password"} autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full rounded-md border bg-card px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring" />
              <button type="button" onClick={() => setVerLogin((v) => !v)} className="shrink-0 rounded-md border bg-card px-2.5 text-xs text-muted-foreground hover:bg-secondary">{verLogin ? "Ocultar" : "Ver"}</button>
            </div>
          </div>
        )}

        {modo === "criar" && <CampoSenhaForte valor={senha} onChange={setSenha} />}

        <button disabled={carregando || (modo === "recuperar" && espera > 0)} className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60">
          {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : modo === "criar" ? "Criar conta" : espera > 0 ? `Reenviar em ${espera}s` : enviouRec ? "Reenviar link de recuperação" : "Enviar link de recuperação"}
        </button>
      </form>

      {modo === "recuperar" && enviouRec && (
        <div className="mt-4 rounded-lg border bg-card p-3 text-xs space-y-2">
          <p className="text-muted-foreground">Recebeu um código numérico no e-mail em vez de link? Digite abaixo:</p>
          <div className="flex gap-1.5">
            <input value={codigoRec} onChange={(e) => setCodigoRec(e.target.value.replace(/\D/g, "").slice(0, 8))} placeholder="Código de 6 dígitos" className="flex-1 rounded-md border bg-background px-2.5 py-1.5 font-mono text-sm" />
            <button type="button" disabled={codigoRec.length < 6} onClick={async () => {
              const ate = bloqueadoAte();
              if (ate > Date.now()) {
                setMsg({ tipo: "erro", texto: `Muitas tentativas. Aguarde ${Math.ceil((ate - Date.now()) / 60000)} min.` });
                return;
              }
              const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: codigoRec, type: "recovery" });
              if (error) { falhaLogin(); setMsg({ tipo: "erro", texto: "Código inválido ou expirado." }); }
              else { limparFalhas(); nav({ to: "/conta" }); }
            }} className="rounded-md bg-secondary px-3 py-1.5 font-medium hover:bg-accent disabled:opacity-50">Validar</button>
          </div>
        </div>
      )}

      {modo === "criar" && <p className="mt-3 text-xs text-muted-foreground">Ao criar a conta você concorda com a nossa <a href="/privacidade" className="underline">Política de Privacidade</a>.</p>}
      <p className="mt-3 text-xs text-muted-foreground">🔒 Confira se o endereço do site está correto antes de digitar sua senha.</p>
      {msg && <p className={`mt-4 text-sm ${msg.tipo === "erro" ? "text-destructive" : "text-success"}`}>{msg.texto}</p>}
      {modo === "recuperar" && (
        <button type="button" onClick={() => { setModo("entrar"); setMsg(null); }} className="mt-6 text-sm underline">Voltar para entrar</button>
      )}
    </main>
  );
}
