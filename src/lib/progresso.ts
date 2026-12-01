import { useEffect, useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { registrar, registrarLogin } from "@/lib/seguranca";
import { obterStatusAcesso } from "@/lib/curso.functions";

const KEY = "devdozero:concluidas";

// Loja compartilhada entre todos os componentes
let feitas: string[] = [];
let usuario: User | null = null;
let liberado = false;
let iniciado = false;
const ouvintes = new Set<() => void>();
const emitir = () => ouvintes.forEach((f) => f());
let snapshot: { feitas: string[]; usuario: User | null; liberado: boolean } = { feitas, usuario, liberado };
const atualizar = () => { snapshot = { feitas, usuario, liberado }; emitir(); };

function salvarLocal() { localStorage.setItem(KEY, JSON.stringify(feitas)); }

async function sincronizar(u: User | null) {
  usuario = u;
  if (u) {
    void registrarLogin(u.id);
    obterStatusAcesso().then((r) => { liberado = r.liberado; atualizar(); }).catch(() => { liberado = false; atualizar(); });
    // envia o progresso local para a conta e carrega o da nuvem
    const locais = feitas;
    if (locais.length) await supabase.from("progresso").upsert(locais.map((item_id) => ({ user_id: u.id, item_id })), { ignoreDuplicates: true });
    const { data } = await supabase.from("progresso").select("item_id").range(0, 9999);
    feitas = [...new Set([...(data ?? []).map((r) => r.item_id), ...locais])];
    salvarLocal();
  } else {
    liberado = false;
  }
  atualizar();
}

function iniciar() {
  if (iniciado) return;
  iniciado = true;
  try { feitas = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { feitas = []; }
  atualizar();
  const eraRecovery = window.location.hash.includes("type=recovery");
  supabase.auth.getUser().then(({ data }) => {
    void sincronizar(data.user);
    if (eraRecovery && data.user && window.location.pathname !== "/conta") window.location.assign("/conta?recuperar=1");
  });
  supabase.auth.onAuthStateChange((evento, sessao) => {
    if ((evento === "SIGNED_IN" || evento === "PASSWORD_RECOVERY") && sessao?.user.id !== usuario?.id) void sincronizar(sessao?.user ?? null);
    if (evento === "PASSWORD_RECOVERY" && window.location.pathname !== "/conta") window.location.assign("/conta?recuperar=1");
    if (evento === "SIGNED_OUT") { usuario = null; liberado = false; feitas = []; salvarLocal(); atualizar(); }
  });
}

export async function sair() {
  if (usuario) await registrar(usuario.id, "logout");
  await supabase.auth.signOut();
}

const vazio = { feitas: [] as string[], usuario: null as User | null, liberado: false };

const diaIso = (d: Date) => `dia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function calcularOfensiva(lista: string[]): number {
  const dias = new Set(lista.filter((x) => x.startsWith("dia-")));
  if (!dias.size) return 0;
  const cursor = new Date();
  if (!dias.has(diaIso(cursor))) cursor.setDate(cursor.getDate() - 1);
  let cont = 0;
  while (dias.has(diaIso(cursor))) {
    cont++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return cont;
}

export function useProgresso() {
  useEffect(iniciar, []);
  const s = useSyncExternalStore((cb) => { ouvintes.add(cb); return () => ouvintes.delete(cb); }, () => snapshot, () => vazio);
  const alternar = (id: string) => {
    const tinha = feitas.includes(id);
    const hoje = diaIso(new Date());
    const marcarHoje = !tinha && !id.startsWith("dia-") && !feitas.includes(hoje);
    feitas = tinha ? feitas.filter((x) => x !== id) : [...feitas, id, ...(marcarHoje ? [hoje] : [])];
    salvarLocal(); atualizar();
    if (usuario) {
      const q = supabase.from("progresso");
      if (tinha) void q.delete().eq("item_id", id);
      else void q.upsert([{ user_id: usuario.id, item_id: id }, ...(marcarHoje ? [{ user_id: usuario.id, item_id: hoje }] : [])], { ignoreDuplicates: true });
    }
  };
  return { feitas: s.feitas, usuario: s.usuario, liberado: s.liberado, alternar, feita: (id: string) => s.feitas.includes(id), ofensiva: calcularOfensiva(s.feitas) };
}
