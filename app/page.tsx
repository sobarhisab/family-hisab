'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Home, List, Plus, TrendingUp, TrendingDown, Users, Camera, X, BookOpen, Bell, LogOut } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('home');
  const [txs, setTxs] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [txType, setTxType] = useState<'income'|'expense'>('expense');
  const [txAmt, setTxAmt] = useState('');
  const [txCat, setTxCat] = useState('');
  const [txMember, setTxMember] = useState('');
  const [txNote, setTxNote] = useState('');
  const [noteText, setNoteText] = useState('');
  const [voucher, setVoucher] = useState<File|null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string>('');
  const [supabase, setSupabase] = useState<any>(null);

  useEffect(() => {
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    );
    setSupabase(client);

    client.auth.getSession().then(({ data }: any) => {
      setSession(data.session);
      if (data.session) loadAll(data.session.user.id, client);
    });

    const { data: sub } = client.auth.onAuthStateChange((_e: any, s: any) => {
      setSession(s);
      if (s) loadAll(s.user.id, client);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadAll(uid: string, client: any = supabase) {
    if (!client) return;
    const [t, m, c, n, r] = await Promise.all([
      client.from('transactions').select('*').order('created_at', { ascending: false }).limit(50),
      client.from('family_members').select('*').eq('user_id', uid).eq('is_active', true),
      client.from('categories').select('*').eq('user_id', uid),
      client.from('notes').select('*').order('created_at', { ascending: false }),
      client.from('reminders').select('*').eq('status', 'pending').order('remind_at', { ascending: true })
    ]);
    setTxs(t.data || []);
    setMembers(m.data || []);
    setCats(c.data || []);
    setNotes(n.data || []);
    setReminders(r.data || []);
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true); setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setLoading(false);
  }

  async function logout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  }

  function pickVoucher(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setVoucher(file);
    setVoucherPreview(URL.createObjectURL(file));
  }

  async function saveTransaction() {
    if (!session || !txAmt || Number(txAmt) <= 0 || !supabase) return;
    setLoading(true);
    let voucherPath = null;
    if (voucher) {
      const ext = voucher.name.split('.').pop() || 'jpg';
      const path = `${session.user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('vouchers').upload(path, voucher);
      if (!upErr) voucherPath = path;
    }
    await supabase.from('transactions').insert({
      user_id: session.user.id,
      type: txType,
      amount: Number(txAmt),
      category_id: txCat || null,
      member_id: txMember || null,
      note: txNote || null,
      voucher_path: voucherPath
    });
    setTxAmt(''); setTxNote(''); setVoucher(null); setVoucherPreview('');
    setShowAdd(false);
    await loadAll(session.user.id);
    setLoading(false);
  }

  async function saveNote() {
    if (!session || !noteText.trim() || !supabase) return;
    await supabase.from('notes').insert({ user_id: session.user.id, content: noteText });
    setNoteText(''); setShowNote(false);
    await loadAll(session.user.id);
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white font-bold text-2xl mb-4">হ</div>
            <h1 className="text-2xl font-bold text-slate-900">My Daily Hisab</h1>
            <p className="text-slate-500 text-sm mt-1">আপনার পারিবারিক হিসাবের সাথী</p>
          </div>
          <form onSubmit={login} className="space-y-4">
            <input type="email" placeholder="ইমেইল" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 text-sm" required />
            <input type="password" placeholder="পাসওয়ার্ড" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 text-sm" required />
            {error && <p className="text-rose-500 text-xs">{error}</p>}
            <button disabled={loading} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
              {loading ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;
  const expenseCats = cats.filter(c => c.type === 'expense').map(c => ({
    ...c,
    total: txs.filter(t => t.category_id === c.id).reduce((s, t) => s + Number(t.amount), 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <div className="bg-white px-5 pt-6 pb-4 border-b border-slate-100 sticky top-0 z-20">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div>
            <p className="text-xs text-slate-500">স্বাগতম</p>
            <h1 className="text-xl font-bold text-slate-900">আমার হিসাব</h1>
          </div>
          <button onClick={logout} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4 max-w-md mx-auto">
        {tab === 'home' && (
          <>
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl p-6 text-white shadow-lg">
              <p className="text-indigo-100 text-xs">মোট ব্যালেন্স</p>
              <h2 className="text-3xl font-bold mt-1">৳{netBalance.toLocaleString('bn-BD')}</h2>
              <div className="flex gap-4 mt-4 text-xs">
                <div className="flex items-center gap-1.5"><TrendingUp size={14}/> আয় ৳{totalIncome.toLocaleString('bn-BD')}</div>
                <div className="flex items-center gap-1.5"><TrendingDown size={14}/> ব্যয় ৳{totalExpense.toLocaleString('bn-BD')}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 rounded-2xl p-4">
                <p className="text-xs text-blue-700">নেট সঞ্চয়</p>
                <p className="text-xl font-bold text-blue-900 mt-1">৳{netBalance.toLocaleString('bn-BD')}</p>
                <p className="text-xs text-blue-600 mt-1">{savingsRate.toFixed(1)}%</p>
              </div>
              <div className="bg-purple-50 rounded-2xl p-4">
                <p className="text-xs text-purple-700">লেনদেন সংখ্যা</p>
                <p className="text-xl font-bold text-purple-900 mt-1">{txs.length}</p>
                <p className="text-xs text-purple-600 mt-1">মোট এন্ট্রি</p>
              </div>
            </div>

            {expenseCats.length > 0 && (
              <div className="bg-white rounded-2xl p-5">
                <h3 className="font-bold text-slate-900 mb-3">খরচের বিভাজন</h3>
                <div className="space-y-3">
                  {expenseCats.slice(0, 6).map(c => {
                    const pct = totalExpense > 0 ? (c.total / totalExpense) * 100 : 0;
                    return (
                      <div key={c.id}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-700 font-medium">{c.icon} {c.name_bn}</span>
                          <span className="text-slate-900 font-semibold">৳{c.total.toLocaleString('bn-BD')}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-3">সাম্প্রতিক লেনদেন</h3>
              {txs.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">এখনো কোনো লেনদেন নেই</p>
              ) : (
                <div className="space-y-3">
                  {txs.slice(0, 5).map(t => {
                    const c = cats.find(x => x.id === t.category_id);
                    const m = members.find(x => x.id === t.member_id);
                    return (
                      <div key={t.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: (c?.color || '#6366f1') + '20' }}>
                            <span>{c?.icon || '📦'}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{c?.name_bn || 'অন্যান্য'}</p>
                            <p className="text-xs text-slate-500">{m?.name || 'সাধারণ'} · {t.note || 'কোনো নোট নেই'}</p>
                          </div>
                        </div>
                        <p className={`text-sm font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.type === 'income' ? '+' : '−'}৳{Number(t.amount).toLocaleString('bn-BD')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'tx' && (
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-bold text-slate-900 mb-4">সব লেনদেন ({txs.length})</h3>
            {txs.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-10">কোনো লেনদেন নেই</p>
            ) : (
              <div className="space-y-3">
                {txs.map(t => {
                  const c = cats.find(x => x.id === t.category_id);
                  return (
                    <div key={t.id} className="flex items-center justify-between py-2 border-b border-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: (c?.color || '#6366f1') + '20' }}>
                          <span>{c?.icon || '📦'}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{c?.name_bn || 'অন্যান্য'}</p>
                          <p className="text-xs text-slate-500">{t.transaction_date}</p>
                        </div>
                      </div>
                      <p className={`text-sm font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t.type === 'income' ? '+' : '−'}৳{Number(t.amount).toLocaleString('bn-BD')}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'family' && (
          <div className="bg-white rounded-2xl p-5">
            <h3 className="font-bold text-slate-900 mb-4">ফ্যামিলি সদস্য ({members.length})</h3>
            <div className="grid grid-cols-2 gap-3">
              {members.map(m => {
                const spent = txs.filter(t => t.member_id === m.id && t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
                return (
                  <div key={m.id} className="p-4 rounded-2xl" style={{ background: m.color + '15' }}>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm mb-2" style={{ background: m.color }}>
                      {m.name.charAt(0)}
                    </div>
                    <p className="text-sm font-bold text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-500 mt-1">খরচ: ৳{spent.toLocaleString('bn-BD')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <>
            <div className="bg-white rounded-2xl p-5">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-slate-900">নোটবুক ({notes.length})</h3>
                <button onClick={() => setShowNote(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ নোট</button>
              </div>
              {notes.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">কোনো নোট নেই</p>
              ) : (
                <div className="space-y-3">
                  {notes.map(n => (
                    <div key={n.id} className="p-4 rounded-xl bg-amber-50 border-l-4 border-amber-400">
                      <p className="text-sm text-slate-800">{n.content}</p>
                      <p className="text-xs text-slate-400 mt-2">{new Date(n.created_at).toLocaleDateString('bn-BD')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-3">রিমাইন্ডার ({reminders.length})</h3>
              {reminders.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">কোনো রিমাইন্ডার নেই</p>
              ) : (
                <div className="space-y-2">
                  {reminders.map(r => (
                    <div key={r.id} className="p-3 rounded-xl bg-slate-50 flex items-start gap-3">
                      <Bell size={16} className="text-indigo-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{r.title}</p>
                        <p className="text-xs text-slate-500">{r.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <button onClick={() => setShowAdd(true)}
        className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-xl flex items-center justify-center z-30">
        <Plus size={26} />
      </button>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-20">
        <div className="max-w-md mx-auto grid grid-cols-4 py-2">
          {[
            { id: 'home', icon: Home, label: 'হোম' },
            { id: 'tx', icon: List, label: 'লেনদেন' },
            { id: 'family', icon: Users, label: 'পরিবার' },
            { id: 'notes', icon: BookOpen, label: 'নোট' }
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-1 py-1 ${tab === t.id ? 'text-indigo-600' : 'text-slate-400'}`}>
              <t.icon size={20} />
              <span className="text-[10px] font-medium">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">নতুন লেনদেন</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setTxType('expense')}
                  className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'expense' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'}`}>ব্যয়</button>
                <button onClick={() => setTxType('income')}
                  className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'income' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'}`}>আয়</button>
              </div>
              <input type="number" placeholder="পরিমাণ (৳)" value={txAmt} onChange={e => setTxAmt(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
              <select value={txCat} onChange={e => setTxCat(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm">
                <option value="">ক্যাটাগরি বাছুন</option>
                {cats.filter(c => c.type === txType).map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name_bn}</option>
                ))}
              </select>
              <select value={txMember} onChange={e => setTxMember(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm">
                <option value="">খরচ কার জন্য?</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input placeholder="নোট (ঐচ্ছিক)" value={txNote} onChange={e => setTxNote(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
              
              <label className="block">
                <span className="text-xs text-slate-500 mb-1 block">ভাউচার/রসিদ ছবি</span>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer">
                  <input type="file" accept="image/*" capture="environment" onChange={pickVoucher} className="hidden" id="voucherInput" />
                  <label htmlFor="voucherInput" className="cursor-pointer">
                    {voucherPreview ? (
                      <img src={voucherPreview} alt="preview" className="max-h-32 mx-auto rounded-lg" />
                    ) : (
                      <div className="text-slate-400 text-sm flex flex-col items-center gap-1">
                        <Camera size={20} />
                        <span>ছবি তুলুন বা আপলোড করুন</span>
                      </div>
                    )}
                  </label>
                </div>
              </label>

              <button onClick={saveTransaction} disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
                {loading ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showNote && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowNote(false)}>
          <div className="bg-white rounded-3xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-3">নতুন নোট</h3>
            <textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={4}
              placeholder="আপনার নোট লিখুন..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
            <button onClick={saveNote} className="w-full mt-3 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm">
              সেভ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
