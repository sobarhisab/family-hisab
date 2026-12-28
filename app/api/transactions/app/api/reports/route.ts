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

// GET /api/reports?user_id=xxx&range=daily|monthly|yearly
export async function GET(req: Request) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get('user_id');
    const range = searchParams.get('range') || 'daily';

    if (!user_id) {
      return NextResponse.json({ error: 'user_id প্রয়োজন' }, { status: 400 });
    }

    const supabase = getAdminClient();

    const now = new Date();
    let startDate: string;

    if (range === 'daily') {
      startDate = now.toISOString().slice(0, 10);
    } else if (range === 'monthly') {
      startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    } else {
      startDate = `${now.getFullYear()}-01-01`;
    }

    const { data: txs, error } = await supabase
      .from('transactions')
      .select('*, categories(name_bn, name_en, icon, color), family_members(name)')
      .eq('user_id', user_id)
      .gte('transaction_date', startDate)
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const income = (txs || []).filter((x: any) => x.type === 'income')
      .reduce((s: number, x: any) => s + Number(x.amount), 0);
    const expense = (txs || []).filter((x: any) => x.type === 'expense')
      .reduce((s: number, x: any) => s + Number(x.amount), 0);

    // ক্যাটাগরি ভিত্তিক ব্যয়
    const catMap: Record<string, { name: string; icon: string; total: number }> = {};
    (txs || []).filter((x: any) => x.type === 'expense').forEach((x: any) => {
      const c = x.categories;
      const key = c?.name_bn || 'অন্যান্য';
      if (!catMap[key]) catMap[key] = { name: key, icon: c?.icon || '📦', total: 0 };
      catMap[key].total += Number(x.amount);
    });

    // সদস্য ভিত্তিক ব্যয়
    const memberMap: Record<string, number> = {};
    (txs || []).filter((x: any) => x.type === 'expense').forEach((x: any) => {
      const m = x.family_members?.name || 'সাধারণ';
      memberMap[m] = (memberMap[m] || 0) + Number(x.amount);
    });

    return NextResponse.json({
      range,
      start_date: startDate,
      income,
      expense,
      net: income - expense,
      transaction_count: txs?.length || 0,
      by_category: Object.values(catMap).sort((a, b) => b.total - a.total),
      by_member: memberMap,
      recent: (txs || []).slice(0, 10)
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}
