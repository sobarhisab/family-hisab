import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(req: NextRequest) {
  try {
    let cfEnv: Record<string, string | undefined> = {};
    try {
      const ctx = await getCloudflareContext({ async: true });
      cfEnv = (ctx?.env ?? {}) as Record<string, string | undefined>;
    } catch {}

    const url = cfEnv.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = cfEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = cfEnv.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !anonKey || !serviceKey) {
      return NextResponse.json(
        { error: "Missing env", hasUrl: !!url, hasAnon: !!anonKey, hasServiceRole: !!serviceKey },
        { status: 500 }
      );
    }

    const token = req.headers.get("x-user-token")?.trim();
    if (!token) return NextResponse.json({ error: "No token" }, { status: 401 });

    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authError } = await userClient.auth.getUser(token);
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [u, a, t, r] = await Promise.all([
      adminClient.from("profiles").select("*", { count: "exact", head: true }),
      adminClient.from("accounts").select("*", { count: "exact", head: true }),
      adminClient.from("transactions").select("*", { count: "exact", head: true }),
      adminClient.from("reminders").select("*", { count: "exact", head: true }),
    ]);

    return NextResponse.json({
      role: "admin",
      metrics: {
        total_users: u.count ?? 0,
        total_accounts: a.count ?? 0,
        total_transactions: t.count ?? 0,
        total_reminders: r.count ?? 0,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
