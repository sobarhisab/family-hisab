'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Home, List, Users, BookOpen, Settings, Plus, TrendingUp, TrendingDown, Camera, X, Bell, LogOut, Globe, Moon, Sun, Trash2, Edit3, Search, Eye, Target, FileText } from 'lucide-react';
import NotesRemindersTab from './components/NotesRemindersTab';
import ReportsTab from './components/ReportsTab';
import SettingsTab from './components/SettingsTab';
import TransactionsTab from './components/TransactionsTab';
import DashboardTab from './components/DashboardTab';
import BudgetTab from './components/BudgetTab';
import GoalsTransferTab from './components/GoalsTransferTab';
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
  const [budgets, setBudgets] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
const [transfers, setTransfers] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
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
  const [avatarUrl, setAvatarUrl] = useState('');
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
const [t1, c1, m1, n1, p1, a1, b1, g1, tr1, r1] = await Promise.all([
  client.from('transactions').select('*').order('created_at', { ascending: false }).limit(200),
  client.from('categories').select('*').eq('user_id', uid),
  client.from('family_members').select('*').eq('user_id', uid).eq('is_active', true),
  client.from('notes').select('*').order('created_at', { ascending: false }),
  client.from('profiles').select('*').eq('id', uid).single(),
  client.from('accounts').select('*').eq('user_id', uid).eq('is_active', true),
  client.from('budgets').select('*').eq('user_id', uid),
  client.from('savings_goals').select('*').eq('user_id', uid),
client.from('transfers').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
 client.from('reminders').select('*').eq('status', 'pending').order('remind_at', { ascending: true }) 
]);
setTxs(t1.data || []);
setCats(c1.data || []);
setMembers(m1.data || []);
setNotes(n1.data || []);
setAccounts(a1.data || []);
setBudgets(b1.data || []);
 setGoals(g1.data || []);
setTransfers(tr1.data || []);
 setReminders(r1.data || []);   
if (p1.data?.full_name) setProfileName(p1.data.full_name);
if (p1.data?.avatar_url) setAvatarUrl(p1.data.avatar_url);    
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
async function register(e: React.FormEvent) {
  e.preventDefault();
  if (!supabase) return;
  setLoading(true);
  setError('');

  const { data, error: err } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
    },
  });

  if (err) {
    setError(err.message);
    setLoading(false);
    return;
  }

  if (data?.session) {
    await supabase.auth.signOut();
  }

  setPassword('');
  setError('অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল ভেরিফাই করে (চালু থাকলে) Email ও Password দিয়ে Login করুন।');
  setLoading(false);
}
  async function forgotPassword() {
  if (!supabase) return;
  if (!email.trim()) {
    setError(lang === 'bn' ? 'আগে Email বক্সে ইমেইল লিখুন।' : 'Please enter your email first.');
    return;
  }
  setLoading(true);
  setError('');

  const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (err) {
    setError(err.message);
  } else {
    setError(
      lang === 'bn'
        ? 'পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে। Inbox/Spam চেক করুন।'
        : 'Password reset link sent to your email. Check Inbox/Spam.'
    );
  }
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
            <button
  type="button"
  onClick={(e) => register(e as any)}
  disabled={loading}
  className="w-full mt-2 rounded-xl border border-indigo-400 py-3 text-indigo-200 font-semibold text-sm disabled:opacity-50"
>
  {loading ? 'Please wait...' : 'Sign Up'}
</button>
<button
  type="button"
  onClick={forgotPassword}
  disabled={loading}
  className="w-full mt-2 text-xs text-indigo-300 hover:underline"
>
  {lang === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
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
  <div className="flex items-center gap-3">
    {avatarUrl ? (
      <img
        src={avatarUrl}
        alt="avatar"
        className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500"
      />
    ) : (
      <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
        {(profileName || session?.user?.email || 'U').charAt(0).toUpperCase()}
      </div>
    )}
    <div>
      <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.welcome}</p>
      <h1 className="text-xl font-bold">{profileName || t.myHisab}</h1>
    </div>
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
  <DashboardTab
    txs={txs}
    cats={cats}
    members={members}
    dark={dark}
    lang={lang}
    t={t}
  />
)}
       {tab === 'tx' && (
  <TransactionsTab
    txs={txs}
    cats={cats}
    members={members}
    accounts={accounts}
    session={session}
    supabase={supabase}
    dark={dark}
    lang={lang}
    t={t}
    onRefresh={() => loadAll(session.user.id)}
  />
)}
  {tab === 'budget' && (
  <BudgetTab
    budgets={budgets}
    cats={cats}
    txs={txs}
    session={session}
    supabase={supabase}
    dark={dark}
    lang={lang}
    t={t}
    onRefresh={() => loadAll(session.user.id)}
  />
)}
       {tab === 'family' && (
  <>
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

    <GoalsTransferTab
      goals={goals}
      transfers={transfers}
      accounts={accounts}
      txs={txs}
      session={session}
      supabase={supabase}
      dark={dark}
      lang={lang}
      t={t}
      onRefresh={() => loadAll(session.user.id)}
    />
  </>
)}
       {tab === 'notes' && (
  <NotesRemindersTab
    notes={notes}
    reminders={reminders}
    session={session}
    supabase={supabase}
    dark={dark}
    lang={lang}
    t={t}
    onRefresh={() => loadAll(session.user.id)}
  />
)}
{tab === 'reports' && (
  <ReportsTab
    txs={txs}
    cats={cats}
    members={members}
    dark={dark}
    lang={lang}
    t={t}
  />
)}
      {tab === 'settings' && (
  <SettingsTab
    session={session}
    supabase={supabase}
    profileName={profileName}
    setProfileName={setProfileName}
    members={members}
    cats={cats}
    accounts={accounts}
    txs={txs}
    transfers={transfers}
    dark={dark}
    setDark={setDark}
    lang={lang}
    setLang={setLang}
    t={t}
    onRefresh={() => loadAll(session.user.id)}
    onLogout={logout}
  />
)}
     

      <div className={`fixed bottom-0 left-0 right-0 border-t z-20 ${dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className="max-w-md mx-auto grid grid-cols-7 py-2">
          {[
            { id: 'home', icon: Home, label: t.home },
            { id: 'tx', icon: List, label: t.tx },
            { id: 'family', icon: Users, label: t.family },
            { id: 'notes', icon: BookOpen, label: t.notes },
            { id: 'reports', icon: FileText, label: t.reports },
            { id: 'budget', icon: Target, label: t.budgets },
            { id: 'settings', icon: Settings, label: t.settings }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 ${
                tab === item.id
                  ? 'text-indigo-500'
                  : dark
                  ? 'text-slate-500'
                  : 'text-slate-400'
              }`}
            >
              <item.icon size={18} />
              <span className="text-[9px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  
 

    <button onClick={() => setShowAdd(true)} className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-xl flex items-center justify-center z-30">
        <Plus size={26} />
      </button>
  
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
