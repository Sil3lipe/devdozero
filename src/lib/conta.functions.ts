import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// LGPD: direito à eliminação — apaga todos os dados e a conta do próprio usuário
export const excluirConta = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = context.userId;
    await supabaseAdmin.from("progresso").delete().eq("user_id", id);
    await supabaseAdmin.from("eventos_seguranca").delete().eq("user_id", id);
    await supabaseAdmin.auth.admin.signOut(id, "global").catch(() => {});
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw new Error("Não foi possível excluir a conta agora.");
    return { ok: true };
  });
