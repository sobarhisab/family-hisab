import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(req: NextRequest) {
  try {
    const cfEnv = (
      await getCloudflareContext({ async: true }).catch(() => null)
    )?.env as Record<string, string | undefined> | undefined;

    const url =
      cfEnv?.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey =
      cfEnv?.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey =
      cfEnv?.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !anonKey) {
      return NextResponse.json(
        { error: "Missing Supabase config" },
        { status: 500 }
      );
    }

    const token = req.headers.get("x-user-token")?.trim();
    if (!token) {
      return NextResponse.json({ error: "No token" }, { status: 401 });
    }

    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authError } =
      await userClient.auth.getUser(token);
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const db = createClient(url, serviceKey || anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile, error: profileError } = await userClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle();

    const role = String(profile?.role ?? "")
      .trim()
      .toLowerCase();
    if (role !== "admin") {
      return NextResponse.json(
        {
          error: "Forbidden",
          userId: authData.user.id,
          email: authData.user.email,
          role: profile?.role ?? null,
          profileError: profileError?.message ?? null,
          usedServiceRole: Boolean(serviceKey),
        },
        { status: 403 }
      );
    }

    const [u, a, t, r] = await Promise.all([
      db.from("profiles").select("*", { count: "exact", head: true }),
      db.from("accounts").select("*", { count: "exact", head: true }),
      db.from("transactions").select("*", { count: "exact", head: true }),
      db.from("reminders").select("*", { count: "exact", head: true }),
    ]);

    return NextResponse.json({
      role,
      metrics: {
        total_users: u.count ?? 0,
        total_accounts: a.count ?? 0,
        total_transactions: t.count ?? 0,
        total_reminders: r.count ?? 0,
      },
      debugErrors: {
        profiles: u.error?.message ?? null,
        accounts: a.error?.message ?? null,
        transactions: t.error?.message ?? null,
        reminders: r.error?.message ?? null,
      },
      hasServiceKey: Boolean(serviceKey),
      serviceKeyLen: serviceKey ? serviceKey.length : 0,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
