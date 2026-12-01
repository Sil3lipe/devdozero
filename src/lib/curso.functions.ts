import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const obterStatusAcesso = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { ehAdmin, temAcessoCurso } = await import("@/server/acesso");
    let claims = context.claims as Record<string, unknown>;
    // Consulta também o registro fresco no banco caso o admin tenha acabado de liberar o acesso
    if (!temAcessoCurso(claims) && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data } = await supabaseAdmin.auth.admin.getUserById(context.userId);
      if (data.user) claims = { ...claims, app_metadata: data.user.app_metadata };
    }
    return {
      liberado: temAcessoCurso(claims),
      admin: ehAdmin(claims),
    };
  });

export const obterLicaoCompleta = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ licaoId: z.string().regex(/^[a-z0-9-]{1,80}$/) }))
  .handler(async ({ context, data }) => {
    const { temAcessoCurso } = await import("@/server/acesso");
    let claims = context.claims as Record<string, unknown>;
    if (!temAcessoCurso(claims) && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const u = await supabaseAdmin.auth.admin.getUserById(context.userId);
      if (u.data.user) claims = { ...claims, app_metadata: u.data.user.app_metadata };
    }
    if (!temAcessoCurso(claims)) {
      return { status: "bloqueada" as const };
    }
    const { trilhas } = await import("@/server/trilhas-completas");
    const licao = trilhas.flatMap((t) => t.modulos.flatMap((m) => m.licoes)).find((l) => l.id === data.licaoId);
    if (!licao) return { status: "nao_encontrada" as const };
    return { status: "ok" as const, licao };
  });

export const obterDesafioCompleto = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ n: z.number().int().min(1).max(100) }))
  .handler(async ({ context, data }) => {
    const { temAcessoCurso } = await import("@/server/acesso");
    let claims = context.claims as Record<string, unknown>;
    if (!temAcessoCurso(claims) && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const u = await supabaseAdmin.auth.admin.getUserById(context.userId);
      if (u.data.user) claims = { ...claims, app_metadata: u.data.user.app_metadata };
    }
    if (!temAcessoCurso(claims)) return { status: "bloqueado" as const };
    const { desafios } = await import("@/server/desafios-completos");
    const d = desafios.find((x) => x.n === data.n);
    return d ? { status: "ok" as const, desafio: d } : { status: "nao_encontrado" as const };
  });

export const obterProjetoCompleto = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) }))
  .handler(async ({ context, data }) => {
    const { temAcessoCurso } = await import("@/server/acesso");
    let claims = context.claims as Record<string, unknown>;
    if (!temAcessoCurso(claims) && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const u = await supabaseAdmin.auth.admin.getUserById(context.userId);
      if (u.data.user) claims = { ...claims, app_metadata: u.data.user.app_metadata };
    }
    if (!temAcessoCurso(claims)) return { status: "bloqueado" as const };
    const { getProjeto } = await import("@/server/projetos-completos");
    const p = getProjeto(data.slug);
    return p ? { status: "ok" as const, projeto: p } : { status: "nao_encontrado" as const };
  });

export const iniciarCheckoutStripe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const stripeKey = process.env["STRIPE_SECRET_KEY"];
    const appUrl = (process.env["PUBLIC_APP_URL"] ?? "https://devdozero-web-production.up.railway.app").replace(/\/+$/, "");
    if (!stripeKey) {
      return { status: "manual" as const };
    }
    const { PRECO_CURSO_CENTAVOS } = await import("@/server/acesso");
    // Preço e quantidade (1) são 100% fixos no servidor — nunca vêm do cliente
    const body = new URLSearchParams({
      mode: "payment",
      success_url: `${appUrl}/trilhas?compra=ok`,
      cancel_url: `${appUrl}/assinar`,
      client_reference_id: context.userId,
      customer_email: String(context.claims["email"] ?? ""),
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "brl",
      "line_items[0][price_data][unit_amount]": String(PRECO_CURSO_CENTAVOS),
      "line_items[0][price_data][product_data][name]": "devdozero — Acesso Completo Vitalício",
    });
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });
    const json = (await res.json()) as { url?: string };
    if (!res.ok || !json.url) throw new Error("Falha ao iniciar pagamento.");
    return { status: "redirect" as const, url: json.url };
  });
