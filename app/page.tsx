'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home, List, Users, BookOpen, Settings, Plus, TrendingUp, TrendingDown,
  Camera, X, Bell, LogOut, Globe, Moon, Sun, Pin, Trash2, Edit3, Check
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

export const dynamic = 'force-dynamic';

type Lang = 'bn' | 'en';

const T = {
  bn: {
    appName: 'My Daily Hisab', tagline: 'আপনার পারিবারিক হিসাবের সাথী',
    email: 'ইমেইল', password: 'পাসওয়ার্ড', login: 'লগইন করুন', loggingIn: 'লগইন হচ্ছে...',
    welcome: 'স্বাগতম', myHisab: 'আমার হিসাব', totalBalance: 'মোট ব্যালেন্স',
    income: 'আয়', expense: 'ব্যয়', netSavings: 'নেট সঞ্চয়',
    txCount: 'লেনদেন সংখ্যা', totalEntries: 'মোট এন্ট্রি',
    expenseBreakdown: 'খরচের বিভাজন', incomeVsExpense: 'আয় বনাম ব্যয়',
    weekly: 'সাপ্তাহিক', monthly: 'মাসিক', yearly: 'বার্ষিক',
    recentTx: 'সাম্প্রতিক লেনদেন', noTx: 'এখনো কোনো লেনদেন নেই',
    allTx: 'সব লেনদেন', noTxAll: 'কোনো লেনদেন নেই',
    family: 'পরিবার', familyMembers: 'ফ্যামিলি সদস্য', spent: 'খরচ',
    notes: 'নোট', notebook: 'নোটবুক', newNote: 'নোট', noNotes: 'কোনো নোট নেই',
    reminders: 'রিমাইন্ডার', noReminders: 'কোনো রিমাইন্ডার নেই',
    settings: 'সেটিংস', profile: 'প্রোফাইল', language: 'ভাষা', theme: 'থিম',
    dark: 'ডার্ক', light: 'লাইট', categories: 'ক্যাটাগরি', accounts: 'অ্যাকাউন্ট',
    logout: 'লগআউট', addTx: 'নতুন লেনদেন', amount: 'পরিমাণ (৳)',
    selectCat: 'ক্যাটাগরি বাছুন', whoSpent: 'খরচ কার জন্য?',
    noteOptional: 'নোট (ঐচ্ছিক)', voucher: 'ভাউচার/রসিদ ছবি',
    uploadVoucher: 'ছবি তুলুন বা আপলোড করুন', save: 'সেভ করুন', saving: 'সেভ হচ্ছে...',
    newNoteTitle: 'নতুন নোট', editNoteTitle: 'নোট এডিট করুন',
    writeNote: 'আপনার নোট লিখুন...', noteTitlePlaceholder: 'শিরোনাম (ঐচ্ছিক)',
    tagPlaceholder: 'ট্যাগ (ঐচ্ছিক)', cancel: 'বাতিল',
    home: 'হোম', tx: 'লেনদেন', general: 'সাধারণ', myInfo: 'আমার তথ্য',
    others: 'অন্যান্য', spentByMember: 'সদস্য অনুযায়ী খরচ',
    newReminder: 'নতুন রিমাইন্ডার', reminderTitle: 'শিরোনাম',
    reminderMsg: 'বার্তা', reminderDate: 'তারিখ ও সময়',
    reminderRepeat: 'রিপিট', once: 'একবার', daily: 'দৈনিক',
    weeklyR: 'সাপ্তাহিক', monthlyR: 'মাসিক', pin: 'পিন', unpin: 'আনপিন',
    autoCropped: 'অটো-ক্রোপ হয়েছে!', processing: 'প্রসেস হচ্ছে...',
    markDone: 'সম্পন্ন', edit: 'এডিট', delete: 'মুছুন',
  },
  en: {
    appName: 'My Daily Hisab', tagline: 'Your family finance companion',
    email: 'Email', password: 'Password', login: 'Login', loggingIn: 'Logging in...',
    welcome: 'Welcome', myHisab: 'My Account', totalBalance: 'Total Balance',
    income: 'Income', expense: 'Expense', netSavings: 'Net Savings',
    txCount: 'Transactions', totalEntries: 'Total entries',
    expenseBreakdown: 'Expense Breakdown', incomeVsExpense: 'Income vs Expense',
    weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly',
    recentTx: 'Recent Transactions', noTx: 'No transactions yet',
    allTx: 'All Transactions', noTxAll: 'No transactions',
    family: 'Family', familyMembers: 'Family Members', spent: 'Spent',
    notes: 'Notes', notebook: 'Notebook', newNote: 'Note', noNotes: 'No notes yet',
    reminders: 'Reminders', noReminders: 'No reminders',
    settings: 'Settings', profile: 'Profile', language: 'Language', theme: 'Theme',
    dark: 'Dark', light: 'Light', categories: 'Categories', accounts: 'Accounts',
    logout: 'Logout', addTx: 'New Transaction', amount: 'Amount (৳)',
    selectCat: 'Select category', whoSpent: 'Who spent?',
    noteOptional: 'Note (optional)', voucher: 'Voucher/Receipt image',
    uploadVoucher: 'Take photo or upload', save: 'Save', saving: 'Saving...',
    newNoteTitle: 'New Note', editNoteTitle: 'Edit Note',
    writeNote: 'Write your note...', noteTitlePlaceholder: 'Title (optional)',
    tagPlaceholder: 'Tag (optional)', cancel: 'Cancel',
    home: 'Home', tx: 'Transactions', general: 'General', myInfo: 'My Info',
    others: 'Others', spentByMember: 'Spending by member',
    newReminder: 'New Reminder', reminderTitle: 'Title',
    reminderMsg: 'Message', reminderDate: 'Date & Time',
    reminderRepeat: 'Repeat', once: 'Once', daily: 'Daily',
    weeklyR: 'Weekly', monthlyR: 'Monthly', pin: 'Pin', unpin: 'Unpin',
    autoCropped: 'Auto-cropped!', processing: 'Processing...',
    markDone: 'Done', edit: 'Edit', delete: 'Delete',
  }
};

/* ========= AUTO-CROP FUNCTION (Canvas-based) ========= */
async function autoCropImage(file: File): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve({ blob: file, dataUrl: url }); return; }

      // Draw at max 1200px wide for processing
      const maxW = 1200;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Detect background color from corners
      const cornerIdx = [0, (canvas.width - 1) * 4, (canvas.height - 1) * canvas.width * 4, (canvas.width * canvas.height - 1) * 4];
      let bgR = 0, bgG = 0, bgB = 0;
      cornerIdx.forEach(i => { bgR += data[i]; bgG += data[i + 1]; bgB += data[i + 2]; });
      bgR /= 4; bgG /= 4; bgB /= 4;

      // Find bounding box of non-background pixels
      const threshold = 45;
      let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
      for (let y = 0; y < canvas.height; y += 2) {
        for (let x = 0; x < canvas.width; x += 2) {
          const i = (y * canvas.width + x) * 4;
          const diff = Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
          if (diff > threshold) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      // If nothing detected (all background), keep original
      if (maxX <= minX || maxY <= minY) {
        minX = 0; minY = 0; maxX = canvas.width; maxY = canvas.height;
      }

      // Add small padding (10px)
      const pad = 10;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(canvas.width, maxX + pad);
      maxY = Math.min(canvas.height, maxY + pad);

      const cropW = maxX - minX;
      const cropH = maxY - minY;

      // Create cropped canvas
      const cropped = document.createElement('canvas');
      cropped.width = cropW;
      cropped.height = cropH;
      const cctx = cropped.getContext('2d');
      if (!cctx) { resolve({ blob: file, dataUrl: url }); return; }
      cctx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

      // Compress to JPEG 80%
      cropped.toBlob((blob) => {
        if (!blob) { resolve({ blob: file, dataUrl: url }); return; }
        const croppedUrl = URL.createObjectURL(blob);
        resolve({ blob, dataUrl: croppedUrl });
      }, 'image/jpeg', 0.8);
    };
    img.onerror = () => resolve({ blob: file, dataUrl: url });
    img.src = url;
  });
}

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
  const [members, setMembers] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmt, setTxAmt] = useState('');
  const [txCat, setTxCat] = useState('');
  const [txMember, setTxMember] = useState('');
  const [txNote, setTxNote] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTag, setNoteTag] = useState('');
  const [noteColor, setNoteColor] = useState('#fbbf24');
  const [remTitle, setRemTitle] = useState('');
  const [remMsg, setRemMsg] = useState('');
  const [remDate, setRemDate] = useState('');
  const [remRepeat, setRemRepeat] = useState('once');
  const [voucher, setVoucher] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string>('');
  const [processingImg, setProcessingImg] = useState(false);
  const [supabase, setSupabase] = useState<any>(null);
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [profileName, setProfileName] = useState('');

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
    const [t, m, c, n, r, a, p] = await Promise.all([
      client.from('transactions').select('*').order('created_at', { ascending: false }).limit(100),
      client.from('family_members').select('*').eq('user_id', uid).eq('is_active', true),
      client.from('categories').select('*').eq('user_id', uid),
      client.from('notes').select('*').order('is_pinned', { ascending: false }).order('created_at', { ascending: false }),
      client.from('reminders').select('*').eq('status', 'pending').order('remind_at', { ascending: true }),
      client.from('accounts').select('*').eq('user_id', uid).eq('is_active', true),
      client.from('profiles').select('*').eq('id', uid).single()
    ]);
    setTxs(t.data || []);
    setMembers(m.data || []);
    setCats(c.data || []);
    setNotes(n.data || []);
    setReminders(r.data || []);
    setAccounts(a.data || []);
    if (p.data?.full_name) setProfileName(p.data.full_name);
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

  async function saveProfileName() {
    if (!session || !supabase || !profileName.trim()) return;
    await supabase.from('profiles').update({ full_name: profileName.trim() }).eq('id', session.user.id);
    alert(lang === 'bn' ? 'নাম সেভ হয়েছে' : 'Name saved');
  }

  /* ===== AUTO-CROP VOUCHER PICKER ===== */
  async function pickVoucher(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingImg(true);
    try {
      const { blob, dataUrl } = await autoCropImage(file);
      const croppedFile = new File([blob], file.name.replace(/\.[^.]+$/, '') + '_cropped.jpg', { type: 'image/jpeg' });
      setVoucher(croppedFile);
      setVoucherPreview(dataUrl);
    } catch {
      setVoucher(file);
      setVoucherPreview(URL.createObjectURL(file));
    }
    setProcessingImg(false);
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
      user_id: session.user.id, type: txType, amount: Number(txAmt),
      category_id: txCat || null, member_id: txMember || null,
      note: txNote || null, voucher_path: voucherPath
    });
    setTxAmt(''); setTxNote(''); setVoucher(null); setVoucherPreview('');
    setShowAdd(false);
    await loadAll(session.user.id);
    setLoading(false);
  }

  /* ===== NOTES CRUD ===== */
  async function saveNote() {
    if (!session || !noteText.trim() || !supabase) return;
    if (editingNote) {
      await supabase.from('notes').update({
        title: noteTitle || null, content: noteText, tag: noteTag || null, color: noteColor
      }).eq('id', editingNote.id);
    } else {
      await supabase.from('notes').insert({
        user_id: session.user.id, title: noteTitle || null,
        content: noteText, tag: noteTag || null, color: noteColor, is_pinned: false
      });
    }
    setNoteText(''); setNoteTitle(''); setNoteTag(''); setNoteColor('#fbbf24'); setEditingNote(null);
    setShowNote(false);
    await loadAll(session.user.id);
  }

  async function togglePin(note: any) {
    if (!supabase) return;
    await supabase.from('notes').update({ is_pinned: !note.is_pinned }).eq('id', note.id);
    await loadAll(session.user.id);
  }

  async function deleteNote(id: string) {
    if (!supabase) return;
    if (lang === 'bn' ? !confirm('নোটটি মুছে ফেলবেন?') : !confirm('Delete this note?')) return;
    await supabase.from('notes').delete().eq('id', id);
    await loadAll(session.user.id);
  }

  function openEditNote(n: any) {
    setEditingNote(n);
    setNoteTitle(n.title || '');
    setNoteText(n.content || '');
    setNoteTag(n.tag || '');
    setNoteColor(n.color || '#fbbf24');
    setShowNote(true);
  }

  /* ===== REMINDERS CRUD ===== */
  async function saveReminder() {
    if (!session || !remTitle.trim() || !remDate || !supabase) return;
    await supabase.from('reminders').insert({
      user_id: session.user.id, title: remTitle.trim(),
      message: remMsg.trim() || null,
      remind_at: new Date(remDate).toISOString(),
      repeat_rule: remRepeat
    });
    setRemTitle(''); setRemMsg(''); setRemDate(''); setRemRepeat('once');
    setShowReminder(false);
    await loadAll(session.user.id);
  }

  async function completeReminder(id: string) {
    if (!supabase) return;
    await supabase.from('reminders').update({ status: 'sent' }).eq('id', id);
    await loadAll(session.user.id);
  }

  async function deleteReminder(id: string) {
    if (!supabase) return;
    await supabase.from('reminders').delete().eq('id', id);
    await loadAll(session.user.id);
  }

  /* ---------- LOGIN SCREEN ---------- */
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
            <input type="email" placeholder={t.email} value={email} onChange={e => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm ${dark ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'border-slate-200'}`} required />
            <input type="password" placeholder={t.password} value={password} onChange={e => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm ${dark ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'border-slate-200'}`} required />
            {error && <p className="text-rose-500 text-xs">{error}</p>}
            <button disabled={loading} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
              {loading ? t.loggingIn : t.login}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ---------- CALCULATIONS ---------- */
  const totalIncome = txs.filter(x => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0);
  const totalExpense = txs.filter(x => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

  const expenseCats = cats.filter(c => c.type === 'expense').map(c => ({
    ...c,
    total: txs.filter(x => x.category_id === c.id && x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const pieData = expenseCats.map(c => ({
    name: lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn),
    value: c.total, color: c.color
  }));

  function getBarData() {
    if (chartMode === 'weekly') {
      const days = ['W1', 'W2', 'W3', 'W4'];
      return days.map((d, i) => ({
        name: d,
        income: txs.filter(x => x.type === 'income' && Math.min(3, Math.floor(new Date(x.created_at).getDate() / 8)) === i).reduce((s, x) => s + Number(x.amount), 0),
        expense: txs.filter(x => x.type === 'expense' && Math.min(3, Math.floor(new Date(x.created_at).getDate() / 8)) === i).reduce((s, x) => s + Number(x.amount), 0),
      }));
    }
    if (chartMode === 'yearly') {
      const yrs = Array.from(new Set(txs.map(x => new Date(x.created_at).getFullYear()))).sort().slice(-4);
      if (yrs.length === 0) return [{ name: String(new Date().getFullYear()), income: 0, expense: 0 }];
      return yrs.map(y => ({
        name: String(y),
        income: txs.filter(x => x.type === 'income' && new Date(x.created_at).getFullYear() === y).reduce((s, x) => s + Number(x.amount), 0),
        expense: txs.filter(x => x.type === 'expense' && new Date(x.created_at).getFullYear() === y).reduce((s, x) => s + Number(x.amount), 0),
      }));
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curYear = new Date().getFullYear();
    return months.map((m, i) => ({
      name: m,
      income: txs.filter(x => x.type === 'income' && new Date(x.created_at).getFullYear() === curYear && new Date(x.created_at).getMonth() === i).reduce((s, x) => s + Number(x.amount), 0),
      expense: txs.filter(x => x.type === 'expense' && new Date(x.created_at).getFullYear() === curYear && new Date(x.created_at).getMonth() === i).reduce((s, x) => s + Number(x.amount), 0),
    }));
  }
  const barData = getBarData();

  const bgCls = dark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900';
  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'border-slate-200';

  /* ---------- MAIN APP ---------- */
  return (
    <div className={`min-h-screen pb-24 ${bgCls}`}>
      {/* Top bar */}
      <div className={`px-5 pt-5 pb-3 border-b sticky top-0 z-20 ${dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.welcome}</p>
            <h1 className="text-xl font-bold">{profileName || t.myHisab}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className={`w-9 h-9 rounded-full flex items-center justify-center ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <Globe size={16} />
            </button>
            <button onClick={() => setDark(!dark)}
              className={`w-9 h-9 rounded-full flex items-center justify-center ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 max-w-md mx-auto">
        {/* ================= HOME ================= */}
        {tab === 'home' && (
          <>
            <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
              <div className="absolute right-6 bottom-4 w-16 h-16 bg-white/10 rounded-full" />
              <p className="text-indigo-100 text-xs">{t.totalBalance}</p>
              <h2 className="text-3xl font-bold mt-1">৳{netBalance.toLocaleString('en-US')}</h2>
              <div className="flex gap-5 mt-5 text-xs relative z-10">
                <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full">
                  <TrendingUp size={13} /> {t.income}: ৳{totalIncome.toLocaleString('en-US')}
                </div>
                <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full">
                  <TrendingDown size={13} /> {t.expense}: ৳{totalExpense.toLocaleString('en-US')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-2xl p-4 border ${dark ? 'bg-blue-950/50 border-blue-900' : 'bg-blue-50 border-blue-100'}`}>
                <p className={`text-xs font-medium ${dark ? 'text-blue-300' : 'text-blue-700'}`}>{t.netSavings}</p>
                <p className={`text-xl font-bold mt-1 ${dark ? 'text-blue-100' : 'text-blue-900'}`}>৳{netBalance.toLocaleString('en-US')}</p>
                <p className={`text-xs mt-1 ${dark ? 'text-blue-400' : 'text-blue-600'}`}>{savingsRate.toFixed(1)}%</p>
              </div>
              <div className={`rounded-2xl p-4 border ${dark ? 'bg-purple-950/50 border-purple-900' : 'bg-purple-50 border-purple-100'}`}>
                <p className={`text-xs font-medium ${dark ? 'text-purple-300' : 'text-purple-700'}`}>{t.txCount}</p>
                <p className={`text-xl font-bold mt-1 ${dark ? 'text-purple-100' : 'text-purple-900'}`}>{txs.length}</p>
                <p className={`text-xs mt-1 ${dark ? 'text-purple-400' : 'text-purple-600'}`}>{t.totalEntries}</p>
              </div>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm">{t.incomeVsExpense}</h3>
              </div>
              <div className="flex gap-2 mb-4">
                {(['weekly', 'monthly', 'yearly'] as const).map(m => (
                  <button key={m} onClick={() => setChartMode(m)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${chartMode === m ? 'bg-indigo-600 text-white' : dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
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
                    <Tooltip contentStyle={{ background: dark ? '#1e293b' : '#fff', border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'), borderRadius: 12, fontSize: 12 }} />
                    <Bar dataKey="income" fill="#2563eb" radius={[4, 4, 0, 0]} name={t.income} />
                    <Bar dataKey="expense" fill="#9333ea" radius={[4, 4, 0, 0]} name={t.expense} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-5 mt-2 text-xs">
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" />{t.income}</div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-600" />{t.expense}</div>
              </div>
            </div>

            {pieData.length > 0 && (
              <div className={`rounded-2xl p-4 border ${cardCls}`}>
                <h3 className="font-bold text-sm mb-1">{t.expenseBreakdown}</h3>
                <p className={`text-xs mb-3 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>BDT · {new Date().toLocaleString('en-US', { month: 'long' })}</p>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(v: any) => `৳${Number(v).toLocaleString('en-US')}`}
                        contentStyle={{ background: dark ? '#1e293b' : '#fff', border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'), borderRadius: 12, fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {pieData.slice(0, 6).map((c, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="w-1 h-8 rounded-full mt-0.5" style={{ background: c.color }} />
                      <div>
                        <p className={`text-xs truncate max-w-[110px] ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{c.name}</p>
                        <p className="text-sm font-bold">৳{c.value.toLocaleString('en-US')}</p>
                      </div>
                    </div>
                  ))}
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
                    const m = members.find(y => y.id === x.member_id);
                    return (
                      <div key={x.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: (c?.color || '#6366f1') + '20' }}>
                            {c?.icon || '📦'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{lang === 'bn' ? (c?.name_bn || 'অন্যান্য') : (c?.name_en || c?.name_bn || 'Other')}</p>
                            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{m?.name || ''} {x.note ? '· ' + x.note : ''}</p>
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

        {/* ================= TRANSACTIONS ================= */}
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
                          <p className="text-sm font-semibold">{lang === 'bn' ? (c?.name_bn || 'অন্যান্য') : (c?.name_en || c?.name_bn || 'Other')}</p>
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

        {/* ================= FAMILY ================= */}
        {tab === 'family' && (
          <div className={`rounded-2xl p-4 border ${cardCls}`}>
            <h3 className="font-bold text-sm mb-1">{t.familyMembers} ({members.length})</h3>
            <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.spentByMember}</p>
            <div className="grid grid-cols-2 gap-3">
              {members.map(m => {
                const spent = txs.filter(x => x.member_id === m.id && x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);
                return (
                  <div key={m.id} className="p-4 rounded-2xl" style={{ background: m.color + (dark ? '25' : '15') }}>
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

        {/* ================= NOTES & REMINDERS ================= */}
        {tab === 'notes' && (
          <>
            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm">{t.notebook} ({notes.length})</h3>
                <button onClick={() => { setEditingNote(null); setNoteTitle(''); setNoteText(''); setNoteTag(''); setShowNote(true); }}
                  className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ {t.newNote}</button>
              </div>
              {notes.length === 0 ? (
                <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{t.noNotes}</p>
              ) : (
                <div className="space-y-3">
                  {notes.map(n => (
                    <div key={n.id} className={`p-4 rounded-xl border-l-4 relative ${dark ? 'bg-amber-950/30' : 'bg-amber-50'}`}
                      style={{ borderLeftColor: n.color || '#fbbf24' }}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          {n.title && <p className="text-sm font-bold mb-1">{n.title}</p>}
                          <p className="text-sm">{n.content}</p>
                          <div className="flex items-center gap-2 mt-2">
                            {n.tag && <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/10">{n.tag}</span>}
                            <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-400'}`}>{new Date(n.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5 ml-2">
                          <button onClick={() => togglePin(n)} className={`p-1.5 rounded-lg ${n.is_pinned ? 'bg-amber-400 text-white' : (dark ? 'bg-slate-700' : 'bg-white')}`}>
                            <Pin size={12} />
                          </button>
                          <button onClick={() => openEditNote(n)} className={`p-1.5 rounded-lg ${dark ? 'bg-slate-700' : 'bg-white'}`}>
                            <Edit3 size={12} />
                          </button>
                          <button onClick={() => deleteNote(n.id)} className="p-1.5 rounded-lg bg-rose-100 text-rose-600">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm">{t.reminders} ({reminders.length})</h3>
                <button onClick={() => setShowReminder(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ {t.newReminder}</button>
              </div>
              {reminders.length === 0 ? (
                <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{t.noReminders}</p>
              ) : (
                <div className="space-y-2">
                  {reminders.map(r => (
                    <div key={r.id} className={`p-3 rounded-xl flex items-start justify-between gap-2 ${dark ? 'bg-slate-700' : 'bg-slate-50'}`}>
                      <div className="flex items-start gap-3">
                        <Bell size={16} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-semibold">{r.title}</p>
                          {r.message && <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{r.message}</p>}
                          <p className="text-[10px] text-indigo-500 mt-1">{new Date(r.remind_at).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => completeReminder(r.id)} className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600"><Check size={12} /></button>
                        <button onClick={() => deleteReminder(r.id)} className="p-1.5 rounded-lg bg-rose-100 text-rose-600"><Trash2 size={12} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ================= SETTINGS ================= */}
        {tab === 'settings' && (
          <>
            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-4">{t.profile}</h3>
              <label className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.myInfo}</label>
              <div className="flex gap-2 mt-1">
                <input value={profileName} onChange={e => setProfileName(e.target.value)}
                  placeholder={t.myInfo}
                  className={`flex-1 px-3 py-2.5 rounded-xl border text-sm ${inputCls}`} />
                <button onClick={saveProfileName} className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">{t.save}</button>
              </div>
              <p className={`text-xs mt-2 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{session.user.email}</p>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-4">{t.general}</h3>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Globe size={18} className="text-indigo-500" />
                  <span className="text-sm font-medium">{t.language}</span>
                </div>
                <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
                  className="px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                  {lang === 'bn' ? 'বাংলা' : 'English'}
                </button>
              </div>
              <div className={`flex items-center justify-between py-3 border-t ${dark ? 'border-slate-700' : 'border-slate-100'}`}>
                <div className="flex items-center gap-3">
                  {dark ? <Moon size={18} className="text-indigo-500" /> : <Sun size={18} className="text-amber-500" />}
                  <span className="text-sm font-medium">{t.theme}</span>
                </div>
                <button onClick={() => setDark(!dark)}
                  className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                  {dark ? t.dark : t.light}
                </button>
              </div>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-3">{t.categories} ({cats.length})</h3>
              <div className="flex flex-wrap gap-2">
                {cats.map(c => (
                  <span key={c.id} className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    {c.icon} {lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)}
                  </span>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-3">{t.accounts} ({accounts.length})</h3>
              <div className="space-y-2">
                {accounts.map(a => (
                  <div key={a.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: a.color + '20' }}>
                        <span className="text-sm">💳</span>
                      </div>
                      <span className="text-sm font-medium">{a.name}</span>
                    </div>
                    <span className={`text-xs capitalize ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{a.type.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={logout}
              className="w-full py-3 rounded-2xl bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2">
              <LogOut size={16} /> {t.logout}
            </button>
          </>
        )}
      </div>

      {/* Floating Add Button */}
      <button onClick={() => setShowAdd(true)}
        className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-xl flex items-center justify-center z-30 active:scale-95 transition">
        <Plus size={26} />
      </button>

      {/* Bottom Nav */}
      <div className={`fixed bottom-0 left-0 right-0 border-t z-20 ${dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className="max-w-md mx-auto grid grid-cols-5 py-2">
          {[
            { id: 'home', icon: Home, label: t.home },
            { id: 'tx', icon: List, label: t.tx },
            { id: 'family', icon: Users, label: t.family },
            { id: 'notes', icon: BookOpen, label: t.notes },
            { id: 'settings', icon: Settings, label: t.settings }
          ].map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 ${tab === item.id ? 'text-indigo-500' : (dark ? 'text-slate-500' : 'text-slate-400')}`}>
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className={`rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto ${dark ? 'bg-slate-800' : 'bg-white'}`} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">{t.addTx}</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setTxType('expense')}
                  className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'expense' ? 'bg-rose-500 text-white' : (dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}`}>{t.expense}</button>
                <button onClick={() => setTxType('income')}
                  className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'income' ? 'bg-emerald-500 text-white' : (dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}`}>{t.income}</button>
              </div>
              <input type="number" placeholder={t.amount} value={txAmt} onChange={e => setTxAmt(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <select value={txCat} onChange={e => setTxCat(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.selectCat}</option>
                {cats.filter(c => c.type === txType).map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)}</option>
                ))}
              </select>
              <select value={txMember} onChange={e => setTxMember(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.whoSpent}</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input placeholder={t.noteOptional} value={txNote} onChange={e => setTxNote(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />

              <div>
                <span className={`text-xs mb-1 block ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.voucher}</span>
                <div className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer ${dark ? 'border-slate-600' : 'border-slate-200'}`}>
                  <input type="file" accept="image/*" capture="environment" onChange={pickVoucher} className="hidden" id="voucherInput" />
                  <label htmlFor="voucherInput" className="cursor-pointer">
                    {processingImg ? (
                      <div className="text-sm text-indigo-500 py-2">{t.processing}</div>
                    ) : voucherPreview ? (
                      <div>
                        <img src={voucherPreview} alt="preview" className="max-h-32 mx-auto rounded-lg" />
                        <p className="text-[10px] text-emerald-600 mt-1 font-semibold">✓ {t.autoCropped}</p>
                      </div>
                    ) : (
                      <div className={`text-sm flex flex-col items-center gap-1 ${dark ? 'text-slate-400' : 'text-slate-400'}`}>
                        <Camera size={20} />
                        <span>{t.uploadVoucher}</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <button onClick={saveTransaction} disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
                {loading ? t.saving : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Note Modal */}
      {showNote && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowNote(false)}>
          <div className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`} onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-3">{editingNote ? t.editNoteTitle : t.newNoteTitle}</h3>
            <div className="space-y-3">
              <input value={noteTitle} onChange={e => setNoteTitle(e.target.value)}
                placeholder={t.noteTitlePlaceholder}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={4}
                placeholder={t.writeNote}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <div className="flex gap-3">
                <input value={noteTag} onChange={e => setNoteTag(e.target.value)}
                  placeholder={t.tagPlaceholder}
                  className={`flex-1 px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
                <input type="color" value={noteColor} onChange={e => setNoteColor(e.target.value)}
                  className="w-14 h-12 rounded-xl border cursor-pointer" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowNote(false)} className={`flex-1 py-3 rounded-xl font-semibold text-sm ${dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t.cancel}</button>
                <button onClick={saveNote} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm">{t.save}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Reminder Modal */}
      {showReminder && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowReminder(false)}>
          <div className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`} onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-3">{t.newReminder}</h3>
            <div className="space-y-3">
              <input value={remTitle} onChange={e => setRemTitle(e.target.value)}
                placeholder={t.reminderTitle}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <input value={remMsg} onChange={e => setRemMsg(e.target.value)}
                placeholder={t.reminderMsg}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              <div>
                <label className={`text-xs mb-1 block ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.reminderDate}</label>
                <input type="datetime-local" value={remDate} onChange={e => setRemDate(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`} />
              </div>
              <div>
                <label className={`text-xs mb-1 block ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.reminderRepeat}</label>
                <select value={remRepeat} onChange={e => setRemRepeat(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                  <option value="once">{t.once}</option>
                  <option value="daily">{t.daily}</option>
                  <option value="weekly">{t.weeklyR}</option>
                  <option value="monthly">{t.monthlyR}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowReminder(false)} className={`flex-1 py-3 rounded-xl font-semibold text-sm ${dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t.cancel}</button>
                <button onClick={saveReminder} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm">{t.save}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
