import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const API_SECRET = process.env.API_SECRET;

function hasValidServerSecret(req: NextRequest): boolean {
  if (!API_SECRET) return true;
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader) return true;
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  return token === API_SECRET;
}

export async function GET(req: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          error: "Missing SUPABASE env variables on server",
          hasUrl: Boolean(SUPABASE_URL),
          hasAnon: Boolean(SUPABASE_ANON_KEY),
          hasServiceRole: Boolean(SERVICE_ROLE_KEY),
        },
        { status: 500 }
      );
    }

    if (!hasValidServerSecret(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accessToken = req.headers.get("x-user-token")?.trim();
    if (!accessToken) {
      return NextResponse.json({ error: "Missing user authentication token" }, { status: 401 });
    }

    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Invalid session", detail: authError?.message },
        { status: 401 }
      );
    }

    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    if (profileError) {
      return NextResponse.json(
        { error: "Profile check failed", detail: profileError.message },
        { status: 500 }
      );
    }

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const profilesRes = await adminClient
      .from("profiles")
      .select("*", { count: "exact", head: true });
    const accountsRes = await adminClient
      .from("accounts")
      .select("*", { count: "exact", head: true });
    const transactionsRes = await adminClient
      .from("transactions")
      .select("*", { count: "exact", head: true });
    const remindersRes = await adminClient
      .from("reminders")
      .select("*", { count: "exact", head: true });

    return NextResponse.json({
      role: "admin",
      metrics: {
        total_users: profilesRes.count ?? 0,
        total_accounts: accountsRes.count ?? 0,
        total_transactions: transactionsRes.count ?? 0,
        total_reminders: remindersRes.count ?? 0,
      },
      warnings: {
        profiles: profilesRes.error?.message ?? null,
        accounts: accountsRes.error?.message ?? null,
        transactions: transactionsRes.error?.message ?? null,
        reminders: remindersRes.error?.message ?? null,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: "Internal server error", detail: message },
      { status: 500 }
    );
  }
}
