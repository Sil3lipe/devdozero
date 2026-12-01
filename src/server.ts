import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Cabeçalhos de segurança: HTTPS obrigatório, anti-clickjacking/phishing, sem sniffing
const SEGURANCA: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Content-Security-Policy":
    "upgrade-insecure-requests; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://lovable.dev https://*.lovable.dev https://*.lovable.app",
};

function comSeguranca(response: Response): Response {
  const r = new Response(response.body, response);
  for (const [k, v] of Object.entries(SEGURANCA)) if (!r.headers.has(k)) r.headers.set(k, v);
  return r;
}

// Escudo de rede: bloqueia varreduras automáticas, métodos perigosos e requisições gigantes
const CAMINHOS_ATAQUE = /(^|\/)(\.env|\.git|\.ht|wp-admin|wp-login|xmlrpc\.php|phpmyadmin|\.php$|cgi-bin|\.aws|\.ssh|config\.json$|server-status)/i;
const METODOS = new Set(["GET", "HEAD", "POST", "OPTIONS"]);
const MAX_CORPO = 1_000_000;

function escudo(request: Request): Response | null {
  const url = new URL(request.url);
  if (!METODOS.has(request.method)) return new Response("Method Not Allowed", { status: 405 });
  if (CAMINHOS_ATAQUE.test(url.pathname)) return new Response("Not Found", { status: 404 });
  if (url.pathname.length > 2048 || url.search.length > 4096) return new Response("URI Too Long", { status: 414 });
  const tamanho = Number(request.headers.get("content-length") ?? 0);
  if (tamanho > MAX_CORPO) return new Response("Payload Too Large", { status: 413 });
  return null;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const bloqueio = escudo(request);
    if (bloqueio) return comSeguranca(bloqueio);
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/api/webhook/stripe") {
      try {
        const segredo = process.env["STRIPE_WEBHOOK_SECRET"] ?? "";
        const corpo = await request.text();
        const { validarAssinaturaStripe } = await import("./server/acesso");
        if (!validarAssinaturaStripe(corpo, request.headers.get("stripe-signature"), segredo)) {
          return comSeguranca(new Response("Invalid signature", { status: 400 }));
        }
        const evento = JSON.parse(corpo) as { type?: string; data?: { object?: { client_reference_id?: string; payment_status?: string } } };
        const userId = evento.data?.object?.client_reference_id;
        if (evento.type === "checkout.session.completed" && evento.data?.object?.payment_status === "paid" && userId && /^[0-9a-f-]{36}$/i.test(userId)) {
          const { supabaseAdmin } = await import("./integrations/supabase/client.server");
          const atual = await supabaseAdmin.auth.admin.getUserById(userId);
          await supabaseAdmin.auth.admin.updateUserById(userId, {
            app_metadata: { ...(atual.data.user?.app_metadata ?? {}), premium: true },
          });
        }
        return comSeguranca(new Response(JSON.stringify({ received: true }), { status: 200, headers: { "content-type": "application/json" } }));
      } catch {
        return comSeguranca(new Response("Webhook error", { status: 400 }));
      }
    }
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return comSeguranca(await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return comSeguranca(new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      }));
    }
  },
};
