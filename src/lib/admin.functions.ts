import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const obterDadosAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    let adminEmail = (process.env["ADMIN_EMAIL"] ?? "").trim().toLowerCase();
    if (!adminEmail) {
      try {
        const fs = await import("node:fs");
        const m = fs.readFileSync(".env", "utf8").match(/^ADMIN_EMAIL=(.+)$/m);
        if (m?.[1]) adminEmail = m[1].trim().toLowerCase();
      } catch { /* ignora se não houver .env */ }
    }
    const emailUsuario = String(context.claims["email"] ?? "").toLowerCase();

    if (!adminEmail) {
      return { status: "sem_config" as const, emailUsuario };
    }
    if (emailUsuario !== adminEmail) {
      return { status: "negado" as const, emailUsuario };
    }
    if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      return { status: "sem_service_key" as const, emailUsuario };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: perfis, count: totalUsuarios }, { count: totalProgresso }, { data: alertas }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id,nome,email,telefone,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(50),
      supabaseAdmin.from("progresso").select("item_id", { count: "exact", head: true }),
      supabaseAdmin.from("eventos_seguranca").select("id,tipo,navegador,suspeito,created_at").eq("suspeito", true).order("created_at", { ascending: false }).limit(20),
    ]);

    return {
      status: "ok" as const,
      emailUsuario,
      totalUsuarios: totalUsuarios ?? 0,
      totalProgresso: totalProgresso ?? 0,
      perfis: perfis ?? [],
      alertas: alertas ?? [],
    };
  });
