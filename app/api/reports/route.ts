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

function getAccessToken(req: NextRequest): string | null {
  const userToken = req.headers.get("x-user-token")?.trim();
  if (userToken) return userToken;

  // বিকল্পভাবে আলাদা কাস্টম হেডার ব্যবহার করতে পারেন, যাতে Bearer API_SECRET-এর সাথে না মিলে
  return null;
}

export async function GET(req: NextRequest) {
  try {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    // ১. সার্ভার/প্রাইভেট API_SECRET যাচাই
    if (!isValidBearerSecret(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ২. ইউজার টোকেন যাচাই (Supabase RLS সম্মান করার জন্য anon key + user JWT)
    const accessToken = getAccessToken(req);
    if (!accessToken) {
      return NextResponse.json(
        { error: "Missing user authentication token" },
        { status: 401 }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    // ৩. ইনপুট ভ্যালিডেশন
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month"); // ঐচ্ছিক: YYYY-MM
    if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return NextResponse.json(
        { error: "Invalid month format. Use YYYY-MM." },
        { status: 400 }
      );
    }

    let query = supabase
      .from("transactions")
      .select("id, amount, type, category_id, occurred_at")
      .eq("user_id", authData.user.id);

    if (month) {
      const startDate = `${month}-01`;
      const [yearStr, monthStr] = month.split("-");
      const nextMonthDate = new Date(Date.UTC(Number(yearStr), Number(monthStr), 1))
        .toISOString()
        .slice(0, 10);
      query = query.gte("occurred_at", startDate).lt("occurred_at", nextMonthDate);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: "Failed to load report" }, { status: 500 });
    }

    const summary = (data ?? []).reduce(
      (acc, row) => {
        const amt = Number(row.amount) || 0;
        if (row.type === "income") acc.income += amt;
        if (row.type === "expense") acc.expense += amt;
        return acc;
      },
      { income: 0, expense: 0 }
    );

    return NextResponse.json({
      month: month ?? "all",
      income: summary.income,
      expense: summary.expense,
      balance: summary.income - summary.expense,
      count: data?.length ?? 0,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
