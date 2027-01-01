import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const API_SECRET = process.env.API_SECRET;

function isValidBearerSecret(req: NextRequest): boolean {
  if (!API_SECRET) return false;
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  return token.length > 0 && token === API_SECRET;
}

export async function GET(req: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return NextResponse.json({ error: "Server configuration missing" }, { status: 500 });
    }

    if (!isValidBearerSecret(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accessToken = req.headers.get("x-user-token")?.trim();
    if (!accessToken) {
      return NextResponse.json({ error: "Missing user authentication token" }, { status: 401 });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const nowIso = new Date().toISOString();

    // কলামের নাম (due_at / is_completed) আপনার reminders টেবিল অনুযায়ী মিলিয়ে নিন
    const { data, error } = await supabase
      .from("reminders")
      .select("id, title, due_at, is_completed")
      .eq("user_id", authData.user.id)
      .lte("due_at", nowIso)
      .order("due_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Failed to load due reminders" }, { status: 500 });
    }

    const dueItems = (data ?? []).filter((item) => !item.is_completed);

    return NextResponse.json({
      count: dueItems.length,
      reminders: dueItems,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
