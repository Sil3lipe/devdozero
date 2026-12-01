import { createHmac, timingSafeEqual } from "node:crypto";

export const PRECO_CURSO_CENTAVOS = 9700; // R$ 97,00 fixo no servidor (nunca vem do cliente)
export const PRECO_CURSO_FORMATADO = "R$ 97,00";

export function lerAdminEmail(): string {
  let adminEmail = (process.env["ADMIN_EMAIL"] ?? "").trim().toLowerCase();
  if (!adminEmail && process.env["NODE_ENV"] !== "production") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const fs = require("node:fs") as typeof import("node:fs");
      const m = fs.readFileSync(".env", "utf8").match(/^ADMIN_EMAIL=(.+)$/m);
      if (m?.[1]) adminEmail = m[1].trim().toLowerCase();
    } catch { /* ignora em dev */ }
  }
  return adminEmail;
}

export function ehAdmin(claims: Record<string, unknown>): boolean {
  const adminEmail = lerAdminEmail();
  const email = String(claims["email"] ?? "").toLowerCase();
  const appMeta = claims["app_metadata"] as Record<string, unknown> | undefined;
  const verificado = claims["email_verified"] !== false;
  return appMeta?.["role"] === "admin" || (Boolean(adminEmail) && verificado && email === adminEmail);
}

export function temAcessoCurso(claims: Record<string, unknown>): boolean {
  if (ehAdmin(claims)) return true;
  const appMeta = claims["app_metadata"] as Record<string, unknown> | undefined;
  return appMeta?.["premium"] === true;
}

// Validação criptográfica HMAC-SHA256 do webhook Stripe (sem aceitar confirmação pelo cliente)
export function validarAssinaturaStripe(corpoCru: string, cabecalhoSig: string | null, segredo: string): boolean {
  if (!cabecalhoSig || !segredo) return false;
  const partes = Object.fromEntries(cabecalhoSig.split(",").map((p) => p.split("=") as [string, string]));
  const ts = Number(partes["t"]);
  const v1 = partes["v1"];
  if (!ts || !v1 || Math.abs(Math.floor(Date.now() / 1000) - ts) > 300) return false;
  const esperado = createHmac("sha256", segredo).update(`${ts}.${corpoCru}`, "utf8").digest("hex");
  if (esperado.length !== v1.length) return false;
  return timingSafeEqual(Buffer.from(esperado, "utf8"), Buffer.from(v1, "utf8"));
}
