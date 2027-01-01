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

    const { searchParams } = new URL(req.url);
    const thresholdParam = Number(searchParams.get("threshold") ?? "80");
    const threshold = Number.isFinite(thresholdParam) && thresholdParam > 0 && thresholdParam <= 100
      ? thresholdParam
      : 80;

    // budgets ও transactions টেবিলের কলাম নাম আপনার স্কিমা অনুযায়ী মিলিয়ে নিন
    const [{ data: budgets, error: budgetError }, { data: txns, error: txnError }] =
      await Promise.all([
        supabase
          .from("budgets")
          .select("id, category_id, amount")
          .eq("user_id", authData.user.id),
        supabase
          .from("transactions")
          .select("category_id, amount, type")
          .eq("user_id", authData.user.id)
          .eq("type", "expense"),
      ]);

    if (budgetError || txnError) {
      return NextResponse.json({ error: "Failed to evaluate budget alerts" }, { status: 500 });
    }

    const spentByCategory = new Map<string, number>();
    for (const row of txns ?? []) {
      const key = String(row.category_id ?? "uncategorized");
      spentByCategory.set(key, (spentByCategory.get(key) ?? 0) + (Number(row.amount) || 0));
    }

    const alerts = (budgets ?? [])
      .map((b) => {
        const limit = Number(b.amount) || 0;
        const key = String(b.category_id ?? "uncategorized");
        const spent = spentByCategory.get(key) ?? 0;
        const usagePercent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return {
          budget_id: b.id,
          category_id: b.category_id,
          limit,
          spent,
          usage_percent: usagePercent,
          exceeded: spent > limit,
        };
      })
      .filter((item) => item.usage_percent >= threshold);

    return NextResponse.json({
      threshold,
      count: alerts.length,
      alerts,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
