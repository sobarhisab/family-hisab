import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function checkAuth(req: Request) {
  const auth = req.headers.get('authorization') || '';
  return auth === `Bearer ${process.env.API_SECRET}`;
}

// POST /api/budget-alert — লেনদেনের পর বাজেটের অবস্থা যাচাই
export async function POST(req: Request) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { user_id } = await req.json();
    if (!user_id) return NextResponse.json({ error: 'user_id প্রয়োজন' }, { status: 400 });

    const supabase = getAdminClient();
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // বাজেটগুলো আনুন
    const { data: budgets, error: bErr } = await supabase
      .from('budgets')
      .select('*, categories(name_bn, name_en, icon)')
      .eq('user_id', user_id)
      .eq('month', month)
      .eq('year', year);

    if (bErr) return NextResponse.json({ error: bErr.message }, { status: 500 });

    // এই মাসের ব্যয়গুলো আনুন
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const { data: txs, error: tErr } = await supabase
      .from('transactions')
      .select('amount, category_id, type')
      .eq('user_id', user_id)
      .eq('type', 'expense')
      .gte('transaction_date', start);

    if (tErr) return NextResponse.json({ error: tErr.message }, { status: 500 });

    const alerts: any[] = [];

    (budgets || []).forEach((b: any) => {
      const spent = (txs || [])
        .filter((x: any) => x.category_id === b.category_id)
        .reduce((s: number, x: any) => s + Number(x.amount), 0);

      const pct = b.amount > 0 ? (spent / Number(b.amount)) * 100 : 0;

      if (pct >= 80) {
        alerts.push({
          category: b.categories?.name_bn || 'অন্যান্য',
          icon: b.categories?.icon || '📦',
          budget: Number(b.amount),
          spent,
          percent: Math.round(pct),
          level: pct >= 100 ? 'exceeded' : 'warning'
        });
      }
    });

    return NextResponse.json({
      month,
      year,
      alerts,
      total_budgets: budgets?.length || 0
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}
