'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home, List, Users, BookOpen, Settings, Plus, TrendingUp, TrendingDown,
  Camera, X, Bell, LogOut, Globe, Moon, Sun, Pin, Trash2, Edit3, Check,
  ArrowLeftRight, Search, Eye
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

export const dynamic = 'force-dynamic';

type Lang = 'bn' | 'en';

const T: any = {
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
    logout: 'লগআউট', addTx: 'নতুন লেনদেন', editTx: 'লেনদেন এডিট করুন',
    amount: 'পরিমাণ (৳)', selectCat: 'ক্যাটাগরি বাছুন', whoSpent: 'খরচ কার জন্য?',
    noteOptional: 'নোট (ঐচ্ছিক)', voucher: 'ভাউচার/রসিদ ছবি',
    uploadVoucher: 'ছবি তুলুন বা আপলোড করুন', save: 'সেভ করুন', saving: 'সেভ হচ্ছে...',
    newNoteTitle: 'নতুন নোট', editNoteTitle: 'নোট এডিট করুন',
    writeNote: 'আপনার নোট লিখুন...', noteTitlePlaceholder: 'শিরোনাম (ঐচ্ছিক)',
    tagPlaceholder: 'ট্যাগ (ঐচ্ছিক)', cancel: 'বাতিল',
    home: 'হোম', tx: 'লেনদেন', general: 'সাধারণ', myInfo: 'আমার তথ্য',
    newReminder: 'নতুন রিমাইন্ডার', reminderTitle: 'শিরোনাম',
    reminderMsg: 'বার্তা', reminderDate: 'তারিখ ও সময়',
    reminderRepeat: 'রিপিট', once: 'একবার', daily: 'দৈনিক',
    weeklyR: 'সাপ্তাহিক', monthlyR: 'মাসিক',
    autoCropped: 'অটো-ক্রোপ হয়েছে!', processing: 'প্রসেস হচ্ছে...',
    edit: 'এডিট', delete: 'মুছুন',
    budgets: 'বাজেট', addBudget: 'বাজেট যোগ করুন', budgetLimit: 'মাসিক সীমা (৳)',
    goals: 'সঞ্চয়ের লক্ষ্য', addGoal: 'লক্ষ্য যোগ করুন',
    goalTitle: 'লক্ষ্যের নাম', targetAmount: 'লক্ষ্য পরিমাণ (৳)',
    savedAmount: 'সঞ্চিত পরিমাণ (৳)', addMoney: 'টাকা যোগ করুন',
    transfer: 'ট্রান্সফার', fromAccount: 'যে অ্যাকাউন্ট থেকে',
    toAccount: 'যে অ্যাকাউন্টে', transferAmount: 'পরিমাণ (৳)',
    doTransfer: 'ট্রান্সফার করুন', date: 'তারিখ', account: 'অ্যাকাউন্ট',
    searchTx: 'লেনদেন খুঁজুন...', filterAll: 'সব',
    reports: 'রিপোর্ট', daily: 'দৈনিক', yearlyR: 'বার্ষিক',
    totalIncome: 'মোট আয়', totalExpense: 'মোট ব্যয়', net: 'নেট',
    addMember: 'সদস্য যোগ করুন', memberName: 'নাম', relation: 'সম্পর্ক',
    addCategory: 'ক্যাটাগরি যোগ করুন', catNameBn: 'বাংলা নাম',
    catNameEn: 'ইংরেজি নাম', catType: 'ধরন', icon: 'আইকন',
    exceeded: 'বাজেট ছাড়িয়ে গেছে!', warning: 'বাজেটের ৮০% শেষ!',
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
    logout: 'Logout', addTx: 'New Transaction', editTx: 'Edit Transaction',
    amount: 'Amount (৳)', selectCat: 'Select category', whoSpent: 'Who spent?',
    noteOptional: 'Note (optional)', voucher: 'Voucher/Receipt image',
    uploadVoucher: 'Take photo or upload', save: 'Save', saving: 'Saving...',
    newNoteTitle: 'New Note', editNoteTitle: 'Edit Note',
    writeNote: 'Write your note...', noteTitlePlaceholder: 'Title (optional)',
    tagPlaceholder: 'Tag (optional)', cancel: 'Cancel',
    home: 'Home', tx: 'Transactions', general: 'General', myInfo: 'My Info',
    newReminder: 'New Reminder', reminderTitle: 'Title',
    reminderMsg: 'Message', reminderDate: 'Date & Time',
    reminderRepeat: 'Repeat', once: 'Once', daily: 'Daily',
    weeklyR: 'Weekly', monthlyR: 'Monthly',
    autoCropped: 'Auto-cropped!', processing: 'Processing...',
    edit: 'Edit', delete: 'Delete',
    budgets: 'Budgets', addBudget: 'Add Budget', budgetLimit: 'Monthly limit (৳)',
    goals: 'Savings Goals', addGoal: 'Add Goal',
    goalTitle: 'Goal name', targetAmount: 'Target (৳)',
    savedAmount: 'Saved (৳)', addMoney: 'Add Money',
    transfer: 'Transfer', fromAccount: 'From account',
    toAccount: 'To account', transferAmount: 'Amount (৳)',
    doTransfer: 'Transfer', date: 'Date', account: 'Account',
    searchTx: 'Search transactions...', filterAll: 'All',
    reports: 'Reports', daily: 'Daily', yearlyR: 'Yearly',
    totalIncome: 'Total Income', totalExpense: 'Total Expense', net: 'Net',
    addMember: 'Add Member', memberName: 'Name', relation: 'Relation',
    addCategory: 'Add Category', catNameBn: 'Bangla name',
    catNameEn: 'English name', catType: 'Type', icon: 'Icon',
    exceeded: 'Budget exceeded!', warning: '80% of budget used!',
  }
};

async function autoCropImage(file: File): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve({ blob: file, dataUrl: url }); return; }
      const maxW = 1200;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const cornerIdx = [0, (canvas.width - 1) * 4, (canvas.height - 1) * canvas.width * 4, (canvas.width * canvas.height - 1) * 4];
      let bgR = 0, bgG = 0, bgB = 0;
      cornerIdx.forEach(i => { bgR += data[i]; bgG += data[i + 1]; bgB += data[i + 2]; });
      bgR /= 4; bgG /= 4; bgB /= 4;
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
      if (maxX <= minX || maxY <= minY) { minX = 0; minY = 0; maxX = canvas.width; maxY = canvas.height; }
      const pad = 10;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(canvas.width, maxX + pad);
      maxY = Math.min(canvas.height, maxY + pad);
      const cropW = maxX - minX;
      const cropH = maxY - minY;
      const cropped = document.createElement('canvas');
      cropped.width = cropW;
      cropped.height = cropH;
      const cctx = cropped.getContext('2d');
      if (!cctx) { resolve({ blob: file, dataUrl: url }); return; }
      cctx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
      cropped.toBlob((blob) => {
        if (!blob) { resolve({ blob: file, dataUrl: url }); return; }
        resolve({ blob, dataUrl: URL.createObjectURL(blob) });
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
  const [budgets, setBudgets] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showVoucher, setShowVoucher] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [editingTx, setEditingTx] = useState<any>(null);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmt, setTxAmt] = useState('');
  const [txCat, setTxCat] = useState('');
  const [txMember, setTxMember] = useState('');
  const [txNote, setTxNote] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [txAccount, setTxAccount] = useState('');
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
  const [searchQ, setSearchQ] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [reportRange, setReportRange] = useState<'daily' | 'monthly' | 'yearly'>('monthly');
  const [budgetCat, setBudgetCat] = useState('');
  const [budgetAmt, setBudgetAmt] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');
  const [trFrom, setTrFrom] = useState('');
  const [trTo, setTrTo] = useState('');
  const [trAmt, setTrAmt] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberRel, setMemberRel] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);
  const [catBn, setCatBn] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catType, setCatType] = useState<'income' | 'expense'>('expense');
  const [catIcon, setCatIcon] = useState('📦');
  const [selectedChartMonth, setSelectedChartMonth] = useState(new Date().getMonth());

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
    const [t1, m1, c1, n1, r1, a1, p1, b1, g1, tr1] = await Promise.all([
      client.from('transactions').select('*').order('created_at', { ascending: false }).limit(200),
      client.from('family_members').select('*').eq('user_id', uid).eq('is_active', true),
      client.from('categories').select('*').eq('user_id', uid),
      client.from('notes').select('*').order('is_pinned', { ascending: false }).order('created_at', { ascending: false }),
      client.from('reminders').select('*').eq('status', 'pending').order('remind_at', { ascending: true }),
      client.from('accounts').select('*').eq('user_id', uid).eq('is_active', true),
      client.from('profiles').select('*').eq('id', uid).single(),
      client.from('budgets').select('*, categories(name_bn, name_en, icon, color)').eq('user_id', uid),
      client.from('savings_goals').select('*').eq('user_id', uid).eq('status', 'active'),
      client.from('transfers').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(50)
    ]);
    setTxs(t1.data || []);
    setMembers(m1.data || []);
    setCats(c1.data || []);
    setNotes(n1.data || []);
    setReminders(r1.data || []);
    setAccounts(a1.data || []);
    if (p1.data?.full_name) setProfileName(p1.data.full_name);
    setBudgets(b1.data || []);
    setGoals(g1.data || []);
    setTransfers(tr1.data || []);
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true); setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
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

  function openEditTx(x: any) {
    setEditingTx(x);
    setTxType(x.type);
    setTxAmt(String(x.amount));
    setTxCat(x.category_id || '');
    setTxMember(x.member_id || '');
    setTxNote(x.note || '');
    setTxDate(x.transaction_date || new Date().toISOString().slice(0, 10));
    setTxAccount(x.account_id || '');
    setVoucher(null);
    setVoucherPreview('');
    setShowAdd(true);
  }

  function openNewTx() {
    setEditingTx(null);
    setTxType('expense'); setTxAmt(''); setTxCat(''); setTxMember('');
    setTxNote(''); setTxDate(new Date().toISOString().slice(0, 10)); setTxAccount('');
    setVoucher(null); setVoucherPreview('');
    setShowAdd(true);
  }

  async function saveTransaction() {
    if (!session || !txAmt || Number(txAmt) <= 0 || !supabase) return;
    setLoading(true);
    let voucherPath = editingTx?.voucher_path || null;
    if (voucher) {
      const ext = voucher.name.split('.').pop() || 'jpg';
      const path = `${session.user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('vouchers').upload(path, voucher);
      if (!upErr) voucherPath = path;
    }
    const payload = {
      user_id: session.user.id, type: txType, amount: Number(txAmt),
      category_id: txCat || null, member_id: txMember || null,
      note: txNote || null, voucher_path: voucherPath,
      transaction_date: txDate, account_id: txAccount || null
    };
    if (editingTx) {
      await supabase.from('transactions').update(payload).eq('id', editingTx.id);
    } else {
      await supabase.from('transactions').insert(payload);
    }
    setEditingTx(null);
    setShowAdd(false);
    await loadAll(session.user.id);
    setLoading(false);
  }

  async function deleteTx(id: string) {
    if (!supabase) return;
    if (!confirm(lang === 'bn' ? 'লেনদেনটি মুছে ফেলবেন?' : 'Delete transaction?')) return;
    await supabase.from('transactions').delete().eq('id', id);
    await loadAll(session.user.id);
  }

  async function viewVoucher(path: string) {
    if (!supabase || !path) return;
    const { data } = await supabase.storage.from('vouchers').createSignedUrl(path, 60);
    if (data?.signedUrl) setShowVoucher(data.signedUrl);
  }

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
    if (!confirm(lang === 'bn' ? 'নোটটি মুছে ফেলবেন?' : 'Delete note?')) return;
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

  async function saveReminder() {
    if (!session || !remTitle.trim() || !remDate || !supabase) return;
    await supabase.from('reminders').insert({
      user_id: session.user.id, title: remTitle.trim(),
      message: remMsg.trim() || null,
      remind_at: new Date(remDate).toISOString(), repeat_rule: remRepeat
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

  async function saveBudget() {
    if (!session || !budgetCat || !budgetAmt || !supabase) return;
    const now = new Date();
    await supabase.from('budgets').upsert({
      user_id: session.user.id, category_id: budgetCat,
      amount: Number(budgetAmt), month: now.getMonth() + 1, year: now.getFullYear()
    }, { onConflict: 'user_id,category_id,month,year' });
    setBudgetCat(''); setBudgetAmt('');
    setShowBudget(false);
    await loadAll(session.user.id);
  }

  async function deleteBudget(id: string) {
    if (!supabase) return;
    await supabase.from('budgets').delete().eq('id', id);
    await loadAll(session.user.id);
  }

  async function saveGoal() {
    if (!session || !goalTitle || !goalTarget || !supabase) return;
    await supabase.from('savings_goals').insert({
      user_id: session.user.id, title: goalTitle,
      target_amount: Number(goalTarget), saved_amount: Number(goalSaved || 0), status: 'active'
    });
    setGoalTitle(''); setGoalTarget(''); setGoalSaved('');
    setShowGoal(false);
    await loadAll(session.user.id);
  }

  async function addMoneyToGoal(g: any) {
    const amt = prompt(lang === 'bn' ? 'কত টাকা যোগ করবেন?' : 'How much to add?');
    if (!amt || isNaN(Number(amt)) || !supabase) return;
    const newSaved = Number(g.saved_amount) + Number(amt);
    const status = newSaved >= Number(g.target_amount) ? 'completed' : 'active';
    await supabase.from('savings_goals').update({ saved_amount: newSaved, status }).eq('id', g.id);
    await loadAll(session.user.id);
  }

  async function deleteGoal(id: string) {
    if (!supabase) return;
    await supabase.from('savings_goals').delete().eq('id', id);
    await loadAll(session.user.id);
  }

  async function saveTransfer() {
    if (!session || !trFrom || !trTo || !trAmt || trFrom === trTo || !supabase) return;
    setLoading(true);
    await supabase.from('transfers').insert({
      user_id: session.user.id, from_account_id: trFrom, to_account_id: trTo,
      amount: Number(trAmt), transfer_date: new Date().toISOString().slice(0, 10)
    });
    setTrFrom(''); setTrTo(''); setTrAmt('');
    setShowTransfer(false);
    await loadAll(session.user.id);
    setLoading(false);
  }

  async function addMember() {
    if (!session || !memberName.trim() || !supabase) return;
    await supabase.from('family_members').insert({
      user_id: session.user.id, name: memberName.trim(),
      relation: memberRel.trim() || null, color: '#6366f1'
    });
    setMemberName(''); setMemberRel('');
    setShowAddMember(false);
    await loadAll(session.user.id);
  }

  async function deleteMember(id: string) {
    if (!supabase) return;
    await supabase.from('family_members').update({ is_active: false }).eq('id', id);
    await loadAll(session.user.id);
  }

  async function addCategory() {
    if (!session || !catBn.trim() || !supabase) return;
    await supabase.from('categories').insert({
      user_id: session.user.id, name_bn: catBn.trim(),
      name_en: catEn.trim() || null, type: catType, icon: catIcon || '📦',
      color: catType === 'income' ? '#10b981' : '#6366f1', is_default: false
    });
    setCatBn(''); setCatEn(''); setCatIcon('📦');
    setShowAddCat(false);
    await loadAll(session.user.id);
  }

  async function deleteCategory(id: string) {
    if (!supabase) return;
    await supabase.from('categories').delete().eq('id', id);
    await loadAll(session.user.id);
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

  const totalIncome = txs.filter((x: any) => x.type === 'income').reduce((s: number, x: any) => s + Number(x.amount), 0);
  const totalExpense = txs.filter((x: any) => x.type === 'expense').reduce((s: number, x: any) => s + Number(x.amount), 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

  const filteredTxs = txs.filter((x: any) => {
    const okType = filterType === 'all' || x.type === filterType;
    const okSearch = !searchQ || (x.note || '').toLowerCase().includes(searchQ.toLowerCase());
    return okType && okSearch;
  });

  const monthTxs = txs.filter((x: any) => new Date(x.transaction_date || x.created_at).getMonth() === selectedChartMonth);
  const expenseCats = cats.filter((c: any) => c.type === 'expense').map((c: any) => ({
    ...c,
    total: monthTxs.filter((x: any) => x.category_id === c.id && x.type === 'expense').reduce((s: number, x: any) => s + Number(x.amount), 0)
  })).filter((c: any) => c.total > 0).sort((a: any, b: any) => b.total - a.total);

  const pieData = expenseCats.map((c: any) => ({
    name: lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn),
    value: c.total, color: c.color
  }));

  function getBarData() {
    if (chartMode === 'weekly') {
      const days = ['W1', 'W2', 'W3', 'W4'];
      return days.map((d, i) => ({
        name: d,
        income: txs.filter((x: any) => x.type === 'income' && Math.min(3, Math.floor(new Date(x.transaction_date || x.created_at).getDate() / 8)) === i).reduce((s: number, x: any) => s + Number(x.amount), 0),
        expense: txs.filter((x: any) => x.type === 'expense' && Math.min(3, Math.floor(new Date(x.transaction_date || x.created_at).getDate() / 8)) === i).reduce((s: number, x: any) => s + Number(x.amount), 0),
      }));
    }
    if (chartMode === 'yearly') {
      const yrs = Array.from(new Set(txs.map((x: any) => new Date(x.transaction_date || x.created_at).getFullYear()))).sort().slice(-4);
      if (yrs.length === 0) return [{ name: String(new Date().getFullYear()), income: 0, expense: 0 }];
      return yrs.map((y: any) => ({
        name: String(y),
        income: txs.filter((x: any) => x.type === 'income' && new Date(x.transaction_date || x.created_at).getFullYear() === y).reduce((s: number, x: any) => s + Number(x.amount), 0),
        expense: txs.filter((x: any) => x.type === 'expense' && new Date(x.transaction_date || x.created_at).getFullYear() === y).reduce((s: number, x: any) => s + Number(x.amount), 0),
      }));
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curYear = new Date().getFullYear();
    return months.map((m, i) => ({
      name: m,
      income: txs.filter((x: any) => x.type === 'income' && new Date(x.transaction_date || x.created_at).getFullYear() === curYear && new Date(x.transaction_date || x.created_at).getMonth() === i).reduce((s: number, x: any) => s + Number(x.amount), 0),
      expense: txs.filter((x: any) => x.type === 'expense' && new Date(x.transaction_date || x.created_at).getFullYear() === curYear && new Date(x.transaction_date || x.created_at).getMonth() === i).reduce((s: number, x: any) => s + Number(x.amount), 0),
    }));
  }
  const barData = getBarData();

  const reportTxs = txs.filter((x: any) => {
    const d = new Date(x.transaction_date || x.created_at);
    const now = new Date();
    if (reportRange === 'daily') return d.toDateString() === now.toDateString();
    if (reportRange === 'monthly') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return d.getFullYear() === now.getFullYear();
  });
  const repIncome = reportTxs.filter((x: any) => x.type === 'income').reduce((s: number, x: any) => s + Number(x.amount), 0);
  const repExpense = reportTxs.filter((x: any) => x.type === 'expense').reduce((s: number, x: any) => s + Number(x.amount), 0);

  const monthBudgets = budgets.filter((b: any) => b.month === new Date().getMonth() + 1 && b.year === new Date().getFullYear());
  const budgetAlerts = monthBudgets.map((b: any) => {
    const spent = txs.filter((x: any) => x.category_id === b.category_id && x.type === 'expense' && new Date(x.transaction_date || x.created_at).getMonth() === new Date().getMonth()).reduce((s: number, x: any) => s + Number(x.amount), 0);
    const pct = b.amount > 0 ? (spent / Number(b.amount)) * 100 : 0;
    return { ...b, spent, pct };
  }).filter((b: any) => b.pct >= 80);

  const bgCls = dark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900';
  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'border-slate-200';
  const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className={`min-h-screen pb-28 ${bgCls}`}>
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
        {tab === 'home' && (
          <>
            {budgetAlerts.length > 0 && (
              <div className="bg-rose-500 text-white rounded-2xl p-3 text-xs font-semibold flex items-center gap-2">
                <Bell size={14} />
                {budgetAlerts[0].pct >= 100
                  ? `${t.exceeded} (${lang === 'bn' ? budgetAlerts[0].categories?.name_bn : budgetAlerts[0].categories?.name_en})`
                  : `${t.warning} (${lang === 'bn' ? budgetAlerts[0].categories?.name_bn : budgetAlerts[0].categories?.name_en})`}
              </div>
            )}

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

            {monthBudgets.length > 0 && (
              <div className={`rounded-2xl p-4 border ${cardCls}`}>
                <h3 className="font-bold text-sm mb-3">{t.budgets}</h3>
                <div className="space-y-3">
                  {monthBudgets.map((b: any) => {
                    const spent = txs.filter((x: any) => x.category_id === b.category_id && x.type === 'expense' && new Date(x.transaction_date || x.created_at).getMonth() === new Date().getMonth()).reduce((s: number, x: any) => s + Number(x.amount), 0);
                    const pct = b.amount > 0 ? Math.min(100, (spent / Number(b.amount)) * 100) : 0;
                    const color = pct >= 100 ? '#f43f5e' : pct >= 80 ? '#f59e0b' : '#10b981';
                    return (
                      <div key={b.id}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium">{b.categories?.icon} {lang === 'bn' ? b.categories?.name_bn : b.categories?.name_en}</span>
                          <span className="font-semibold">৳{spent.toLocaleString('en-US')} / ৳{Number(b.amount).toLocaleString('en-US')}</span>
                        </div>
                        <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-3">{t.incomeVsExpense}</h3>
              <div className="flex gap-2 mb-4">
                {(['weekly', 'monthly', 'yearly'] as const).map(m => (
                  <button key={m} onClick={() => setChartMode(m)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium ${chartMode === m ? 'bg-indigo-600 text-white' : dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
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
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-sm">{t.expenseBreakdown}</h3>
                  <select value={selectedChartMonth} onChange={e => setSelectedChartMonth(Number(e.target.value))}
                    className={`text-xs px-2 py-1 rounded-lg border ${inputCls}`}>
                    {monthsList.map((m, i) => <option key={i} value={i}>{m}</option>)}
                  </select>
                </div>
                <p className={`text-xs mb-3 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>BDT</p>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2}>
                        {pieData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(v: any) => `৳${Number(v).toLocaleString('en-US')}`}
                        contentStyle={{ background: dark ? '#1e293b' : '#fff', border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'), borderRadius: 12, fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {pieData.slice(0, 6).map((c: any, i: number) => (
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
                  {txs.slice(0, 5).map((x: any) => {
                    const c = cats.find((y: any) => y.id === x.category_id);
                    const m = members.find((y: any) => y.id === x.member_id);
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

        {tab === 'tx' && (
          <>
            <div className="flex gap-2">
              <div className={`flex-1 flex items-center gap-2 px-3 rounded-xl border ${inputCls}`}>
                <Search size={14} className="text-slate-400" />
                <input value={searchQ} onChange={e => setSearchQ(e.target.value)}
                  placeholder={t.searchTx}
                  className="w-full py-2.5 bg-transparent text-sm outline-none" />
              </div>
              <select value={filterType} onChange={e => setFilterType(e.target.value)}
                className={`px-3 py-2.5 rounded-xl border text-sm ${inputCls}`}>
                <option value="all">{t.filterAll}</option>
                <option value="income">{t.income}</option>
                <option value="expense">{t.expense}</option>
              </select>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-4">{t.allTx} ({filteredTxs.length})</h3>
              {filteredTxs.length === 0 ? (
                <p className={`text-xs text-center py-10 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{t.noTxAll}</p>
              ) : (
                <div className="space-y-2">
                  {filteredTxs.map((x: any) => {
                    const c = cats.find((y: any) => y.id === x.category_id);
                    return (
                      <div key={x.id} className={`flex items-center justify-between py-2.5 border-b ${dark ? 'border-slate-700' : 'border-slate-100'}`}>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: (c?.color || '#6366f1') + '20' }}>
                            {c?.icon || '📦'}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold">{lang === 'bn' ? (c?.name_bn || 'অন্যান্য') : (c?.name_en || c?.name_bn || 'Other')}</p>
                            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {x.transaction_date || new Date(x.created_at).toLocaleDateString()}
                              {x.note ? ' · ' + x.note : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-bold ${x.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {x.type === 'income' ? '+' : '−'}৳{Number(x.amount).toLocaleString('en-US')}
                          </p>
                          {x.voucher_path && (
                            <button onClick={() => viewVoucher(x.voucher_path)} className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600">
                              <Eye size={13} />
                            </button>
                          )}
                          <button onClick={() => openEditTx(x)} className={`p-1.5 rounded-lg ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                            <Edit3 size={13} />
                          </button>
                          <button onClick={() => deleteTx(x.id)} className="p-1.5 rounded-lg bg-rose-100 text-rose-600">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'family' && (
          <>
            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm">{t.familyMembers} ({members.length})</h3>
                <button onClick={() => setShowAddMember(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ {t.addMember}</button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {members.map((m: any) => {
                  const spent = txs.filter((x: any) => x.member_id === m.id && x.type === 'expense').reduce((s: number, x: any) => s + Number(x.amount), 0);
                  return (
                    <div key={m.id} className="p-4 rounded-2xl relative" style={{ background: m.color + (dark ? '25' : '15') }}>
                      <button onClick={() => deleteMember(m.id)} className="absolute top-2 right-2 p-1 rounded-lg bg-white/60 text-rose-500">
                        <Trash2 size={11} />
                      </button>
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

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm">{t.goals} ({goals.length})</h3>
                <button onClick={() => setShowGoal(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ {t.addGoal}</button>
              </div>
              {goals.length === 0 ? (
                <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>—</p>
              ) : (
                <div className="space-y-4">
                  {goals.map((g: any) => {
                    const pct = g.target_amount > 0 ? Math.min(100, (Number(g.saved_amount) / Number(g.target_amount)) * 100) : 0;
                    return (
                      <div key={g.id}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold">{g.title}</span>
                          <span className="font-bold">{pct.toFixed(0)}%</span>
                        </div>
                        <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                          <div className="h-full rounded-full bg-purple-600" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            ৳{Number(g.saved_amount).toLocaleString('en-US')} / ৳{Number(g.target_amount).toLocaleString('en-US')}
                          </p>
                          <div className="flex gap-1">
                            <button onClick={() => addMoneyToGoal(g)} className="text-[10px] px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 font-semibold">+ {t.addMoney}</button>
                            <button onClick={() => deleteGoal(g.id)} className="p-1 rounded-lg bg-rose-100 text-rose-600"><Trash2 size={11} /></button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm">{t.transfer}</h3>
                <button onClick={() => setShowTransfer(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1">
                  <ArrowLeftRight size={12} /> {t.doTransfer}
                </button>
              </div>
              {transfers.length === 0 ? (
                <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>—</p>
              ) : (
                <div className="space-y-2">
                  {transfers.slice(0, 5).map((tr: any) => {
                    const from = accounts.find((a: any) => a.id === tr.from_account_id);
                    const to = accounts.find((a: any) => a.id === tr.to_account_id);
                    return (
                      <div key={tr.id} className="flex justify-between items-center text-xs py-1.5">
                        <span>{from?.name} → {to?.name}</span>
                        <span className="font-bold">৳{Number(tr.amount).toLocaleString('en-US')}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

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
                  {notes.map((n: any) => (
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
                  {reminders.map((r: any) => (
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

        {tab === 'reports' && (
          <div className={`rounded-2xl p-4 border ${cardCls}`}>
            <h3 className="font-bold text-sm mb-3">{t.reports}</h3>
            <div className="flex gap-2 mb-4">
              {(['daily', 'monthly', 'yearly'] as const).map(r => (
                <button key={r} onClick={() => setReportRange(r)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium ${reportRange === r ? 'bg-indigo-600 text-white' : dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                  {r === 'daily' ? t.daily : r === 'monthly' ? t.monthly : t.yearlyR}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className={`p-3 rounded-xl ${dark ? 'bg-emerald-950/50' : 'bg-emerald-50'}`}>
                <p className="text-[10px] text-emerald-600">{t.totalIncome}</p>
                <p className="text-sm font-bold text-emerald-700">৳{repIncome.toLocaleString('en-US')}</p>
              </div>
              <div className={`p-3 rounded-xl ${dark ? 'bg-rose-950/50' : 'bg-rose-50'}`}>
                <p className="text-[10px] text-rose-600">{t.totalExpense}</p>
                <p className="text-sm font-bold text-rose-700">৳{repExpense.toLocaleString('en-US')}</p>
              </div>
              <div className={`p-3 rounded-xl ${dark ? 'bg-indigo-950/50' : 'bg-indigo-50'}`}>
                <p className="text-[10px] text-indigo-600">{t.net}</p>
                <p className="text-sm font-bold text-indigo-700">৳{(repIncome - repExpense).toLocaleString('en-US')}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {reportTxs.slice(0, 20).map((x: any) => {
                const c = cats.find((y: any) => y.id === x.category_id);
                return (
                  <div key={x.id} className="flex justify-between text-xs py-1.5">
                    <span>{c?.icon} {lang === 'bn' ? c?.name_bn : c?.name_en}</span>
                    <span className={x.type === 'income' ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                      {x.type === 'income' ? '+' : '−'}৳{Number(x.amount).toLocaleString('en-US')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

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
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm">{t.budgets} ({monthBudgets.length})</h3>
                <button onClick={() => setShowBudget(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ {t.addBudget}</button>
              </div>
              {monthBudgets.length === 0 ? (
                <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>—</p>
              ) : (
                <div className="space-y-2">
                  {monthBudgets.map((b: any) => (
                    <div key={b.id} className="flex justify-between items-center text-xs py-1.5">
                      <span>{b.categories?.icon} {lang === 'bn' ? b.categories?.name_bn : b.categories?.name_en}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">৳{Number(b.amount).toLocaleString('en-US')}</span>
                        <button onClick={() => deleteBudget(b.id)} className="p-1 rounded-lg bg-rose-100 text-rose-600"><Trash2 size={11} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm">{t.categories} ({cats.length})</h3>
                <button onClick={() => setShowAddCat(true)} className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold">+ {t.addCategory}</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {cats.map((c: any) => (
                  <span key={c.id} className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    {c.icon} {lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)}
                    <button onClick={() => deleteCategory(c.id)} className="text-rose-400 ml-1">×</button>
                  </span>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl p-4 border ${cardCls}`}>
              <h3 className="font-bold text-sm mb-3">{t.accounts} ({accounts.length})</h3>
              <div className="space-y-2">
                {accounts.map((a: any) => {
                  const bal = txs.filter((x: any) => x.account_id === a.id).reduce((s: number, x: any) => s + (x.type === 'income' ? Number(x.amount) : -Number(x.amount)), 0);
                  return (
                    <div key={a.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: a.color + '20' }}>
                          <span className="text-sm">💳</span>
                        </div>
                        <span className="text-sm font-medium">{a.name}</span>
                      </div>
                      <span className="text-sm font-bold">৳{bal.toLocaleString('en-US')}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={logout}
              className="w-full py-3 rounded-2xl bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2">
              <LogOut size={16} /> {t.logout}
            </button>
          </>
        )}
      </div>

      <button onClick={openNewTx}
        className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-xl flex items-center justify-center z-30 active:scale-95 transition">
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
          ].map((item: any) => (
            <button key={item.id} onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 ${tab === item.id ? 'text-indigo-500' : (dark ? 'text-slate-500' : 'text-slate-400')}`}>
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
              <h3 className="font-bold text-lg">{editingTx ? t.editTx : t.addTx}</h3>
              <button onClick={() => { setShowAdd(f
