'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Home, List, Users, BookOpen, Settings, Plus, TrendingUp, TrendingDown, Camera, X, LogOut, Globe, Moon, Sun } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { T, Lang } from './translations';
import { autoCropImage } from './helpers';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('home');
  const [lang, setLang] = useState<Lang>('bn');
  const [dark, setDark] = useState(false);
  const [txs, setTxs] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmt, setTxAmt] = useState('');
  const [txCat, setTxCat] = useState('');
  const [txMember, setTxMember] = useState('');
  const [txNote, setTxNote] = useState('');
  const [voucher, setVoucher] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState('');
  const [supabase, setSupabase] = useState<any>(null);
  const [profileName, setProfileName] = useState('');
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  const t = T[lang];

  useEffect(() => {
    const savedLang = localStorage.getItem('hisab_lang') as Lang | null;
    const savedTheme = localStorage.getItem('hisab_theme');
    if (savedLang) setLang(savedLang);
    if (savedTheme === 'dark') setDark(true);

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

  useEffect(() => {
    localStorage.setItem('hisab_lang', lang);
    localStorage.setItem('hisab_theme', dark ? 'dark' : 'light');
  }, [lang, dark]);

  async function loadAll(uid: string, client: any = supabase) {
    if (!client) return;
    const [t1, c1, m1, n1, p1] = await Promise.all([
      client.from('transactions').select('*').order('created_at', { ascending: false }).limit(200),
      client.from('categories').select('*').eq('user_id', uid),
      client.from('family_members').select('*').eq('user_id', uid).eq('is_active', true),
      client.from('notes').select('*').order('created_at', { ascending: false }),
      client.from('profiles').select('*').eq('id', uid).single()
    ]);
    setTxs(t1.data || []);
    setCats(c1.data || []);
    setMembers(m1.data || []);
    setNotes(n1.data || []);
    if (p1.data?.full_name) setProfileName(p1.data.full_name);
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    setLoading(false);
  }

  async function logout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  }

  async function pickVoucher(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { blob, dataUrl } = await autoCropImage(file);
      const cropped = new File([blob], file.name, { type: 'image/jpeg' });
      setVoucher(cropped);
      setVoucherPreview(dataUrl);
    } catch {
      setVoucher(file);
      setVoucherPreview(URL.createObjectURL(file));
    }
  }

  async function saveTx() {
    if (!session || !txAmt || Number(txAmt) <= 0 || !supabase) return;
    setLoading(true);
    let voucherPath = null;
    if (voucher) {
      const path = `${session.user.id}/${Date.now()}.jpg`;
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
    setTxAmt('');
    setTxNote('');
    setVoucher(null);
    setVoucherPreview('');
    setShowAdd(false);
    await loadAll(session.user.id);
    setLoading(false);
  }

  if (!session) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-5 ${dark ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <div className={`w-full max-w-sm rounded-3xl shadow-xl p-8 ${dark ? 'bg-slate-800' : 'bg-white'}`}>
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white font-bold text-2xl mb-4">৳</div>
            <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{t.appName}</h1>
            <p className={`text-sm mt-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.tagline}</p>
          </div>
          <form onSubmit={login} className="space-y-4">
            <input
              type="email"
              placeholder={t.email}
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm ${dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200'}`}
              required
            />
            <input
              type="password"
              placeholder={t.password}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm ${dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200'}`}
              required
            />
            {error ? <p className="text-rose-500 text-xs">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
            >
              {loading ? t.loggingIn : t.login}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalIncome = txs.filter(x => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0);
  const totalExpense = txs.filter(x => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);
  const netBalance = totalIncome - totalExpense;

  const expenseCats = cats
    .filter(c => c.type === 'expense')
    .map(c => ({
      ...c,
      total: txs.filter(x => x.category_id === c.id && x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0)
    }))
    .filter(c => c.total > 0);

  const pieData = expenseCats.map(c => ({
    name: lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn),
    value: c.total,
    color: c.color
  }));

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const barData = months.map((m, i) => ({
    name: m,
    income: txs.filter(x => x.type === 'income' && new Date(x.created_at).getMonth() === i).reduce((s, x) => s + Number(x.amount), 0),
    expense: txs.filter(x => x.type === 'expense' && new Date(x.created_at).getMonth() === i).reduce((s, x) => s + Number(x.amount), 0)
  }));

  const bgCls = dark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900';
  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';

  return (
    <div className={`min-h-screen pb-24 ${bgCls}`}>
      <div className={`px-5 pt-5 pb-3 border-b sticky top-0 z-20 ${dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.welcome}</p>
            <h1 className="text-xl font-bold">{profileName || t.myHisab}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} className={`w-9 h-9 rounded-full flex items-center justify-center ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <Globe size={16} />
            </button>
            <button onClick={() => setDark(!dark)} className={`w-9 h-9 rounded-full flex items-center justify-center ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 max-w-md mx-auto">
        {tab === 'home' && (
          <>
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl p-6 text-white shadow-lg">
              <p className="text-indigo-100 text-xs">{t.totalBalance}</p>
              <h2 className="text-3xl font-bold mt-1">৳{netBalance.toLocaleString('en-US')}</h2>
              <div className="flex gap-4 mt-4 text-xs">
                <div className="flex items-center gap-1.5"><TrendingUp size={13} /> {t.income}: ৳{totalIncome.toLocaleString('en-US')}</div>
                <div className="flex items-center gap-1.5"><TrendingDown size={13} /> {t.expense}: ৳{totalExpense.toLocaleString('en-US')}</div>
              </div>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-3">{t.incomeVsExpense}</h3>
              <div className="flex gap-2 mb-4">
                {(['weekly', 'monthly', 'yearly'] as const).map(m => (
                  <button key={m} onClick={() => setChartMode(m)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${chartMode === m ? 'bg-indigo-600 text-white' : dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                    {m === 'weekly' ? t.weekly : m === 'monthly' ? t.monthly : t.yearly}
                  </button>
                ))}
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#334155' : '#e2e8f0'} vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: dark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: dark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip />
                    <Bar dataKey="income" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" fill="#9333ea" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {pieData.length > 0 && (
              <div className={`rounded-2xl p-4 border ${cardCls}`}>
                <h3 className="font-bold text-sm mb-3">{t.expenseBreakdown}</h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-3">{t.recentTx}</h3>
              {txs.length === 0 ? (
                <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{t.noTx}</p>
              ) : (
                <div className="space-y-3">
                  {txs.slice(0, 5).map(x => {
                    const c = cats.find(y => y.id === x.category_id);
                    return (
                      <div key={x.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: (c?.color || '#6366f1') + '20' }}>
                            {c?.icon || '📦'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{c?.name_bn || 'অন্যান্য'}</p>
                            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{x.note || ''}</p>
                          </div>
                        </div>
                        <p className={`text-sm font-bold ${x.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {x.type === 'income' ? '+' : '−'}৳{Number(x.amount).toLocaleString('en-US')}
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
          <div className={`rounded-2xl p-4 border ${cardCls}`}>
            <h3 className="font-bold text-sm mb-4">{t.allTx} ({txs.length})</h3>
            {txs.length === 0 ? (
              <p className={`text-xs text-center py-10 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{t.noTxAll}</p>
            ) : (
              <div className="space-y-3">
                {txs.map(x => {
                  const c = cats.find(y => y.id === x.category_id);
                  return (
                    <div key={x.id} className={`flex items-center justify-between py-2 border-b ${dark ? 'border-slate-700' : 'border-slate-50'}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: (c?.color || '#6366f1') + '20' }}>
                          {c?.icon || '📦'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{c?.name_bn || 'অন্যান্য'}</p>
                          <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{new Date(x.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <p className={`text-sm font-bold ${x.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {x.type === 'income' ? '+' : '−'}৳{Number(x.amount).toLocaleString('en-US')}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'family' && (
          <div className={`rounded-2xl p-4 border ${cardCls}`}>
            <h3 className="font-bold text-sm mb-4">{t.familyMembers} ({members.length})</h3>
            <div className="grid grid-cols-2 gap-3">
              {members.map(m => {
                const spent = txs.filter(x => x.member_id === m.id && x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);
                return (
                  <div key={m.id} className="p-4 rounded-2xl" style={{ background: m.color + '15' }}>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm mb-2" style={{ background: m.color }}>
                      {m.name.charAt(0)}
                    </div>
                    <p className="text-sm font-bold">{m.name}</p>
                    <p className={`text-xs mt-1 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{t.spent}: ৳{spent.toLocaleString('en-US')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className={`rounded-2xl p-4 border ${cardCls}`}>
            <h3 className="font-bold text-sm mb-3">{t.notebook} ({notes.length})</h3>
            {notes.length === 0 ? (
              <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{t.noNotes}</p>
            ) : (
              <div className="space-y-3">
                {notes.map(n => (
                  <div key={n.id} className={`p-4 rounded-xl border-l-4 border-amber-400 ${dark ? 'bg-amber-950/30' : 'bg-amber-50'}`}>
                    <p className="text-sm">{n.content}</p>
                    <p className="text-xs text-slate-400 mt-2">{new Date(n.created_at).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className={`rounded-2xl p-4 border ${cardCls}`}>
            <h3 className="font-bold text-sm mb-4">{t.profile}</h3>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{session.user.email}</p>
            <button onClick={logout} className="w-full mt-4 py-3 rounded-2xl bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2">
              <LogOut size={16} /> {t.logout}
            </button>
          </div>
        )}
      </div>

      <button onClick={() => setShowAdd(true)} className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-xl flex items-center justify-center z-30">
        <Plus size={26} />
      </button>

      <div className={`fixed bottom-0 left-0 right-0 border-t z-20 ${dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className="max-w-md mx-auto grid grid-cols-5 py-2">
          {[
            { id: 'home', icon: Home, label: t.home },
            { id: 'tx', icon: List, label: t.tx },
            { id: 'family', icon: Users, label: t.family },
            { id: 'notes', icon: BookOpen, label: t.notes },
            { id: 'settings', icon: Settings, label: t.settings }
          ].map(item => (
            <button key={item.id} onClick={() => setTab(item.id)} className={`flex flex-col items-center gap-1 py-1 ${tab === item.id ? 'text-indigo-500' : (dark ? 'text-slate-500' : 'text-slate-400')}`}>
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className={`rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto ${dark ? 'bg-slate-800' : 'bg-white'}`} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">{t.addTx}</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setTxType('expense')} className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'expense' ? 'bg-rose-500 text-white' : (dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}`}>{t.expense}</button>
                <button onClick={() => setTxType('income')} className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'income' ? 'bg-emerald-500 text-white' : (dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}`}>{t.income}</button>
              </div>
              <input type="number" placeholder={t.amount} value={txAmt} onChange={e => setTxAmt(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <select value={txCat} onChange={e => setTxCat(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.selectCat}</option>
                {cats.filter(c => c.type === txType).map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name_bn}</option>
                ))}
              </select>
              <select value={txMember} onChange={e => setTxMember(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.whoSpent}</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input placeholder={t.noteOptional} value={txNote} onChange={e => setTxNote(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <div className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer ${dark ? 'border-slate-600' : 'border-slate-200'}`}>
                <input type="file" accept="image/*" capture="environment" onChange={pickVoucher} className="hidden" id="voucherInput" />
                <label htmlFor="voucherInput" className="cursor-pointer">
                  {voucherPreview ? (
                    <img src={voucherPreview} alt="preview" className="max-h-32 mx-auto rounded-lg" />
                  ) : (
                    <div className={`text-sm flex flex-col items-center gap-1 ${dark ? 'text-slate-400' : 'text-slate-400'}`}>
                      <Camera size={20} />
                      <span>{t.uploadVoucher}</span>
                    </div>
                  )}
                </label>
              </div>
              <button onClick={saveTx} disabled={loading} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
                {loading ? t.saving : t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
