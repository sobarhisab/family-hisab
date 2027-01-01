import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCloudflareContext } from '@opennextjs/cloudflare';

export const dynamic = 'force-dynamic';

async function getEnvValue(key: string): Promise<string | undefined> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const cfVal = (env as Record<string, string | undefined> | undefined)?.[key];
    if (cfVal) return cfVal;
  } catch {
    // local or non-CF runtime fallback
  }
  return process.env[key];
}

async function getAdminClient() {
  const url = await getEnvValue('NEXT_PUBLIC_SUPABASE_URL');
  const key = await getEnvValue('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function POST(req: Request) {
  const secret = (await getEnvValue('API_SECRET'))?.trim();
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

    const supabase = await getAdminClient();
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

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ transaction: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}
