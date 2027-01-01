import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCloudflareContext } from '@opennextjs/cloudflare';

export const dynamic = 'force-dynamic';

function getEnvValue(key: string): string | undefined {
  try {
    const { env } = getCloudflareContext();
    const cfVal = (env as Record<string, string | undefined> | undefined)?.[key];
    if (cfVal) return cfVal;
  } catch {
    // লোকাল বা non-CF রানটাইমে fallback
  }
  return process.env[key];
}

function getAdminClient() {
  const url = getEnvValue('NEXT_PUBLIC_SUPABASE_URL');
  const key = getEnvValue('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return null;
  return createClient(url, key);
}

function checkAuth(req: Request) {
  const secret = getEnvValue('API_SECRET')?.trim();
  if (!secret) return false;
  const auth = (req.headers.get('authorization') || '').trim();
  return auth === `Bearer ${secret}`;
}

export async function POST(req: Request) {
 const secret = getEnvValue('API_SECRET')?.trim();
const auth = (req.headers.get('authorization') || '').trim();
if (!secret || auth !== `Bearer ${secret}`) {
  return NextResponse.json(
    {
      error: 'Unauthorized',
      hasSecret: Boolean(secret),
      secretLen: secret?.length ?? 0,
      authPrefix: auth.slice(0, 7),
      authLen: auth.length,
    },
    { status: 401 }
  );
}

  try {
    const body = await req.json();
    const { user_id, type, amount, category_id, member_id, note, transaction_date } = body;
    const numericAmount = Number(amount);

    if (!user_id || !['income', 'expense'].includes(type) || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: 'Invalid user_id, type, or amount' }, { status: 400 });
    }

    const supabase = getAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Server config missing' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id,
        type,
        amount: numericAmount,
        category_id: category_id || null,
        member_id: member_id || null,
        note: note || null,
        transaction_date: transaction_date || new Date().toISOString().slice(0, 10),
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, transaction: data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get('user_id');
    if (!user_id) return NextResponse.json({ error: 'user_id required' }, { status: 400 });

    const supabase = getAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Server config missing' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ transactions: data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
