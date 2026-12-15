// FDE Path Academy - organization admin actions that need the service role.
// create_member: an admin creates a ready-to-use account (no confirmation email) inside their organization.
// reset_password: an admin resets the password of an account their organization created.
// Deploy with verify_jwt on. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: who, error: whoErr } = await admin.auth.getUser(token);
    if (whoErr || !who?.user) return json({ error: "Please sign in again" }, 401);
    const me = who.user;
    const { data: mem } = await admin.from("org_members").select("org_id, role").eq("user_id", me.id).maybeSingle();
    if (!mem || mem.role !== "admin") return json({ error: "Only organization admins can do this" }, 403);

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");

    if (action === "create_member") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const name = String(body.name || "").trim().slice(0, 80);
      const role = body.role === "admin" ? "admin" : "member";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Enter a valid email address" }, 400);
      if (password.length < 8) return json({ error: "The password must have at least 8 characters" }, 400);
      const { data: made, error } = await admin.auth.admin.createUser({
        email, password, email_confirm: true,
        user_metadata: { name },
        app_metadata: { created_by_org: mem.org_id },
      });
      if (error || !made?.user) {
        const msg = error?.message || "";
        return json({ error: /already|registered|exists/i.test(msg) ? "This email already has an account. Share the invite code instead - they sign in and join with it." : "Could not create the account" }, 400);
      }
      const { error: e2 } = await admin.from("org_members").insert({ org_id: mem.org_id, user_id: made.user.id, role, display_name: name || null });
      if (e2) { await admin.auth.admin.deleteUser(made.user.id); return json({ error: "Could not add the member" }, 400); }
      return json({ ok: true, user_id: made.user.id });
    }

    if (action === "reset_password") {
      const uid = String(body.user_id || "");
      const password = String(body.password || "");
      if (password.length < 8) return json({ error: "The password must have at least 8 characters" }, 400);
      const { data: m } = await admin.from("org_members").select("user_id").eq("org_id", mem.org_id).eq("user_id", uid).maybeSingle();
      if (!m) return json({ error: "That person is not in your organization" }, 404);
      const { data: target } = await admin.auth.admin.getUserById(uid);
      if (target?.user?.app_metadata?.created_by_org !== mem.org_id) {
        return json({ error: "You can only reset passwords for accounts your organization created. Ask them to use Forgot password." }, 403);
      }
      const { error } = await admin.auth.admin.updateUserById(uid, { password });
      if (error) return json({ error: "Could not reset the password" }, 400);
      return json({ ok: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (_e) {
    return json({ error: "Something went wrong. Try again." }, 500);
  }
});
