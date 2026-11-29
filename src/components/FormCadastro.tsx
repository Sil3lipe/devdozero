import { useId, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export function gerarSenhaSegura(tam = 16): string {
  const min = "abcdefghijkmnopqrstuvwxyz";
  const mai = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const num = "23456789";
  const sim = "!@#$%&*-_";
  const todos = min + mai + num + sim;
  const rnd = crypto.getRandomValues(new Uint32Array(tam));
  const base = [
    min[rnd[0]! % min.length]!,
    mai[rnd[1]! % mai.length]!,
    num[rnd[2]! % num.length]!,
    sim[rnd[3]! % sim.length]!,
    ...Array.from(rnd.slice(4), (n) => todos[n % todos.length]!),
  ];
  for (let i = base.length - 1; i > 0; i--) {
    const j = rnd[i]! % (i + 1);
    [base[i], base[j]] = [base[j]!, base[i]!];
  }
  return base.join("");
}

export function CampoSenhaForte({
  valor,
  onChange,
  rotulo = "Senha",
}: {
  valor: string;
  onChange: (nova: string) => void;
  rotulo?: string;
}) {
  const id = useId();
  const [ver, setVer] = useState(false);
  const [focado, setFocado] = useState(false);
  const [sugestao, setSugestao] = useState(() => gerarSenhaSegura());
  const [copiada, setCopiada] = useState(false);

  const usarSugestao = () => {
    onChange(sugestao);
    setVer(true);
    setFocado(false);
    void navigator.clipboard?.writeText(sugestao);
    setCopiada(true);
    setTimeout(() => setCopiada(false), 3500);
  };

  const pontos = (valor.length >= 8 ? 1 : 0) + (valor.length >= 12 ? 1 : 0) + (/[A-Z]/.test(valor) && /[a-z]/.test(valor) ? 1 : 0) + (/\d/.test(valor) && /[^A-Za-z0-9]/.test(valor) ? 1 : 0);
  const nivel = pontos <= 1 ? ["Fraca", "bg-destructive w-1/4"] : pontos <= 2 ? ["Média", "bg-js w-2/4"] : pontos === 3 ? ["Boa", "bg-css w-3/4"] : ["Forte", "bg-success w-full"];

  return (
    <div className="relative">
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={id}>{rotulo}</label>
        <button
          type="button"
          onClick={() => { const nova = gerarSenhaSegura(); setSugestao(nova); onChange(nova); setVer(true); void navigator.clipboard?.writeText(nova); setCopiada(true); setTimeout(() => setCopiada(false), 3500); }}
          className="text-xs font-medium text-primary underline hover:opacity-80"
        >
          ⚡ Gerar senha forte
        </button>
      </div>

      <div className="mt-1 flex gap-1.5">
        <input
          id={id}
          name="password"
          type={ver ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={8}
          value={valor}
          onFocus={() => setFocado(true)}
          onBlur={() => setTimeout(() => setFocado(false), 180)}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Mínimo de 8 caracteres"
          className="w-full rounded-md border bg-background px-3 py-2.5 font-mono text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button type="button" onClick={() => setVer((v) => !v)} className="shrink-0 rounded-md border bg-background px-2.5 text-xs text-muted-foreground hover:bg-secondary">
          {ver ? "Ocultar" : "Ver"}
        </button>
      </div>

      {focado && !valor && (
        <div className="mt-1.5 rounded-lg border bg-popover p-3 shadow-lg">
          <p className="text-xs text-muted-foreground">🔑 Sugestão de senha forte (estilo Google / LastPass):</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <code className="rounded bg-secondary px-2 py-1 text-xs font-bold">{sugestao}</code>
            <div className="flex gap-1.5">
              <button type="button" onMouseDown={(e) => { e.preventDefault(); setSugestao(gerarSenhaSegura()); }} className="rounded border px-2 py-1 text-xs hover:bg-secondary" title="Outra senha">↻</button>
              <button type="button" onMouseDown={(e) => { e.preventDefault(); usarSugestao(); }} className="rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">Usar senha</button>
            </div>
          </div>
        </div>
      )}

      {valor.length > 0 && (
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
            <div className={`h-full transition-all ${nivel[1]}`} />
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">{copiada ? "Copiada! · " : ""}Força: {nivel[0]}</span>
        </div>
      )}
    </div>
  );
}

const esquema = z.object({
  nome: z.string().trim().min(2, "Digite seu nome").max(100, "Nome muito longo"),
  telefone: z.string().trim().regex(/^[0-9+() -]{10,20}$/, "Telefone inválido (com DDD)"),
  email: z.string().trim().email("E-mail inválido").max(255),
  senha: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
});

function mascara(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
}

export function FormCadastro() {
  const [dados, setDados] = useState({ nome: "", telefone: "", email: "", senha: "" });
  const [erros, setErros] = useState<Partial<Record<keyof typeof dados, string>>>({});
  const [estado, setEstado] = useState<"livre" | "enviando" | "enviado" | "erro">("livre");
  const [msgErro, setMsgErro] = useState("");

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = esquema.safeParse(dados);
    if (!r.success) {
      setErros(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErros({}); setEstado("enviando");
    const { error } = await supabase.auth.signUp({
      email: r.data.email,
      password: r.data.senha,
      options: { emailRedirectTo: window.location.origin, data: { nome: r.data.nome, telefone: r.data.telefone } },
    });
    if (error) {
      setMsgErro(
        /pwned|leaked|compromised/i.test(error.message)
          ? "Essa senha apareceu em vazamentos conhecidos. Clique em 'Gerar senha forte'."
          : /already|registered/i.test(error.message)
            ? "Esse e-mail já tem cadastro. Clique em Entrar no topo."
            : /rate|limit|seconds/i.test(error.message)
              ? "Muitas tentativas seguidas. Aguarde um minuto e tente de novo."
              : "Não foi possível cadastrar agora. Confira os dados e tente novamente.",
      );
      setEstado("erro");
    } else setEstado("enviado");
  };

  if (estado === "enviado") return (
    <div className="rounded-xl border bg-card p-6">
      <p className="text-2xl font-bold">Confira seu e-mail ✉</p>
      <p className="mt-2 text-sm text-muted-foreground">Enviamos um link de confirmação para <strong>{dados.email}</strong>. Após confirmar, entre com seu e-mail e senha.</p>
    </div>
  );

  const campo = (k: "nome" | "telefone" | "email", rotulo: string, tipo: string, extra: object = {}) => (
    <div>
      <label htmlFor={`cad-${k}`} className="block text-sm">{rotulo}</label>
      <input id={`cad-${k}`} name={k} type={tipo} value={dados[k]} {...extra}
        onChange={(e) => setDados({ ...dados, [k]: k === "telefone" ? mascara(e.target.value) : e.target.value })}
        aria-invalid={!!erros[k]}
        className={`mt-1 w-full rounded-md border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring ${erros[k] ? "border-destructive" : ""}`} />
      {erros[k] && <span className="mt-1 block text-xs text-destructive">{erros[k]}</span>}
    </div>
  );

  return (
    <form onSubmit={enviar} noValidate className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-bold">Cadastre-se grátis</h2>
      <p className="mt-1 text-sm text-muted-foreground">Salve seu progresso e estude de qualquer aparelho.</p>
      <div className="mt-5 space-y-3">
        {campo("nome", "Nome", "text", { autoComplete: "name", maxLength: 100 })}
        {campo("telefone", "Telefone", "tel", { autoComplete: "tel", placeholder: "(11) 91234-5678", inputMode: "numeric" })}
        {campo("email", "E-mail", "email", { autoComplete: "username", maxLength: 255 })}
        <div>
          <CampoSenhaForte valor={dados.senha} onChange={(senha) => setDados({ ...dados, senha })} />
          {erros.senha && <span className="mt-1 block text-xs text-destructive">{erros.senha}</span>}
        </div>
      </div>
      <button disabled={estado === "enviando"} className="mt-5 w-full rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-60">
        {estado === "enviando" ? "Criando conta..." : "Criar meu cadastro"}
      </button>
      {estado === "erro" && <p className="mt-3 text-sm text-destructive">{msgErro}</p>}
      <p className="mt-3 text-xs text-muted-foreground">Ao se cadastrar você concorda com a <a href="/privacidade" className="underline">Política de Privacidade</a>.</p>
    </form>
  );
}
