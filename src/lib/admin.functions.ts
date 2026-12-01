import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const obterDadosAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    let adminEmail = (process.env["ADMIN_EMAIL"] ?? "").trim().toLowerCase();
    if (!adminEmail && process.env["NODE_ENV"] !== "production") {
      try {
        const fs = await import("node:fs");
        const m = fs.readFileSync(".env", "utf8").match(/^ADMIN_EMAIL=(.+)$/m);
        if (m?.[1]) adminEmail = m[1].trim().toLowerCase();
      } catch { /* ignora em dev */ }
    }

    const emailUsuario = String(context.claims["email"] ?? "").toLowerCase();
    const appMeta = context.claims["app_metadata"] as Record<string, unknown> | undefined;
    const roleAdmin = appMeta?.["role"] === "admin";
    const emailVerificado = context.claims["email_verified"] !== false;
    const autorizado = roleAdmin || (Boolean(adminEmail) && emailVerificado && emailUsuario === adminEmail);

    if (!autorizado) {
      return { status: "negado" as const };
    }
    if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      return { status: "pendente_servidor" as const };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: perfis, count: totalUsuarios }, { count: totalProgresso }, { data: alertas }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id,nome,email,telefone,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(50),
      supabaseAdmin.from("progresso").select("item_id", { count: "exact", head: true }),
      supabaseAdmin.from("eventos_seguranca").select("id,tipo,navegador,suspeito,created_at").eq("suspeito", true).order("created_at", { ascending: false }).limit(20),
    ]);

    return {
      status: "ok" as const,
      totalUsuarios: totalUsuarios ?? 0,
      totalProgresso: totalProgresso ?? 0,
      perfis: perfis ?? [],
      alertas: alertas ?? [],
    };
  });
