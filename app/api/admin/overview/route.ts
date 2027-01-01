import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const API_SECRET = process.env.API_SECRET;

function hasValidServerSecret(req: NextRequest): boolean {
  if (!API_SECRET) return true; // ব্রাউজার সেশন ব্যবহারের সময় optional
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader) return true; // ব্রাউজার থেকে এলে x-user-token দিয়ে যাচাই হবে
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  return token === API_SECRET;
}

export async function GET(req: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: "Missing SUPABASE env variables on server" },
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
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      { count: totalUsers },
      { count: totalAccounts },
      { count: totalTransactions },
      { count: totalReminders },
    ] = await Promise.all([
      adminClient.from("profiles").select("*", { count: "exact", head: true }),
      adminClient.from("accounts").select("*", { count: "exact", head: true }),
      adminClient.from("transactions").select("*", { count: "exact", head: true }),
      adminClient.from("reminders").select("*", { count: "exact", head: true }),
    ]);

    return NextResponse.json({
      role: "admin",
      metrics: {
        total_users: totalUsers ?? 0,
        total_accounts: totalAccounts ?? 0,
        total_transactions: totalTransactions ?? 0,
        total_reminders: totalReminders ?? 0,
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
