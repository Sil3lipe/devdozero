import { supabase } from "@/integrations/supabase/client";

export type TipoEvento = "login" | "logout" | "novo_dispositivo" | "exportou_dados" | "apagou_progresso";

// Identificador do aparelho sem dados pessoais: navegador + sistema + idioma + fuso
export function dispositivo() {
  const ua = navigator.userAgent;
  const nav = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Outro";
  const so = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Outro";
  return { navegador: `${nav} · ${so}`, id: `${nav}|${so}|${navigator.language}|${Intl.DateTimeFormat().resolvedOptions().timeZone}` };
}

export async function registrar(userId: string, tipo: TipoEvento, suspeito = false) {
  const d = dispositivo();
  await supabase.from("eventos_seguranca").insert({ user_id: userId, tipo, dispositivo: d.id, navegador: d.navegador, suspeito });
}

// No login: verifica se o aparelho é novo para esta conta
export async function registrarLogin(userId: string) {
  const d = dispositivo();
  const chave = `devdozero:login:${userId}`;
  if (sessionStorage.getItem(chave)) return;
  sessionStorage.setItem(chave, "1");
  const { data } = await supabase.from("eventos_seguranca").select("id").eq("dispositivo", d.id).limit(1);
  const { count } = await supabase.from("eventos_seguranca").select("id", { count: "exact", head: true });
  const novo = (count ?? 0) > 0 && !(data ?? []).length;
  await registrar(userId, novo ? "novo_dispositivo" : "login", novo);
}

// Proteção contra força bruta no login (por navegador)
const TENT = "devdozero:tentativas";
export function bloqueadoAte(): number {
  const t: number[] = JSON.parse(localStorage.getItem(TENT) ?? "[]");
  const recentes = t.filter((x) => Date.now() - x < 10 * 60_000);
  return recentes.length >= 5 ? Math.max(...recentes) + 10 * 60_000 : 0;
}
export function falhaLogin() {
  const t: number[] = JSON.parse(localStorage.getItem(TENT) ?? "[]");
  localStorage.setItem(TENT, JSON.stringify([...t, Date.now()].slice(-10)));
}
export function limparFalhas() { localStorage.removeItem(TENT); }

// Anti-phishing: só aceita redirecionamento para caminhos do próprio site
export function caminhoSeguro(p: string | null | undefined) {
  return p && p.startsWith("/") && !p.startsWith("//") ? p : "/";
}
