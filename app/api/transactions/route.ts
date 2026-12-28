import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// Bearer টোকেন যাচাই
function checkAuth(req: Request) {
  const auth = req.headers.get('authorization') || '';
  return auth === `Bearer ${process.env.API_SECRET}`;
}

// POST /api/transactions — নতুন লেনদেন যোগ
export async function POST(req: Request) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { user_id, type, amount, category_id, member_id, note, transaction_date } = body;

    if (!user_id || !type || !amount) {
      return NextResponse.json({ error: 'user_id, type, amount প্রয়োজন' }, { status: 400 });
    }

    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id,
        type,
        amount: Number(amount),
        category_id: category_id || null,
        member_id: member_id || null,
        note: note || null,
        transaction_date: transaction_date || new Date().toISOString().slice(0, 10)
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, transaction: data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}

// GET /api/transactions — সাম্প্রতিক লেনদেন দেখা
export async function GET(req: Request) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get('user_id');
    if (!user_id) return NextResponse.json({ error: 'user_id প্রয়োজন' }, { status: 400 });

    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ transactions: data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
  }
}
