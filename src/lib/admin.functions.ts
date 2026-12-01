import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const obterDadosAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { ehAdmin } = await import("@/server/acesso");
    if (!ehAdmin(context.claims as Record<string, unknown>)) {
      return { status: "negado" as const };
    }
    if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      return { status: "pendente_servidor" as const };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: perfis, count: totalUsuarios }, { count: totalProgresso }, { data: alertas }, usuariosAuth] = await Promise.all([
      supabaseAdmin.from("profiles").select("id,nome,email,telefone,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(50),
      supabaseAdmin.from("progresso").select("item_id", { count: "exact", head: true }),
      supabaseAdmin.from("eventos_seguranca").select("id,tipo,navegador,suspeito,created_at").eq("suspeito", true).order("created_at", { ascending: false }).limit(20),
      supabaseAdmin.auth.admin.listUsers({ perPage: 50 }),
    ]);

    const mapaPremium = new Map<string, boolean>();
    for (const u of usuariosAuth.data?.users ?? []) {
      mapaPremium.set(u.id, u.app_metadata?.["premium"] === true);
    }

    return {
      status: "ok" as const,
      totalUsuarios: totalUsuarios ?? 0,
      totalProgresso: totalProgresso ?? 0,
      perfis: (perfis ?? []).map((p) => ({ ...p, premium: mapaPremium.get(p.id) === true })),
      alertas: alertas ?? [],
    };
  });

export const definirAcessoAluno = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), premium: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { ehAdmin } = await import("@/server/acesso");
    if (!ehAdmin(context.claims as Record<string, unknown>)) throw new Error("Acesso negado.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const atual = await supabaseAdmin.auth.admin.getUserById(data.userId);
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      app_metadata: { ...(atual.data.user?.app_metadata ?? {}), premium: data.premium },
    });
    if (error) throw new Error("Não foi possível alterar o acesso.");
    return { ok: true };
  });
