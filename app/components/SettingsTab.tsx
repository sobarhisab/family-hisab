'use client';

import { useState, useEffect } from 'react';
import { User, Users, Tag, Wallet, Globe, Moon, Sun, LogOut, Plus, Trash2, Save, X, Camera, Download, Upload, FileText } from 'lucide-react';

export default function SettingsTab(props: any) {
  const {
    session,
    supabase,
    profileName = '',
    setProfileName,
    members = [],
    cats = [],
    accounts = [],
    txs = [],
    transfers = [],
    dark,
    setDark,
    lang,
    setLang,
    t,
    onRefresh,
    onLogout
  } = props;

  const [nameInput, setNameInput] = useState(profileName);
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);

  // Member form
  const [showMember, setShowMember] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberRel, setMemberRel] = useState('');

  // Category form
  const [showCat, setShowCat] = useState(false);
  const [catBn, setCatBn] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catType, setCatType] = useState<'income' | 'expense'>('expense');
  const [catIcon, setCatIcon] = useState('📦');

  // Account form
  const [showAcc, setShowAcc] = useState(false);
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState('mobile_banking');
  const [accBalance, setAccBalance] = useState('');
  const [accColor, setAccColor] = useState('#10b981');

  // Password state
  const [newPassword, setNewPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    setNameInput(profileName);
  }, [profileName]);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    supabase
      .from('profiles')
      .select('avatar_url')
      .eq('id', session.user.id)
      .single()
      .then(({ data }: any) => {
        if (data?.avatar_url) setAvatarUrl(data.avatar_url);
      });
  }, [supabase, session]);

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';

  /* ===== Password Change ===== */
  async function handleChangePassword() {
    if (!supabase) return;

    const email = session?.user?.email;
    if (!email) {
      setPwMsg(lang === 'bn' ? 'ইমেইল পাওয়া যায়নি।' : 'User email not found.');
      return;
    }

    if (!currentPassword) {
      setPwMsg(
        lang === 'bn'
          ? 'বর্তমান পাসওয়ার্ড লিখুন।'
          : 'Please enter your current password.'
      );
      return;
    }

    if (newPassword.length < 6) {
      setPwMsg(
        lang === 'bn'
          ? 'কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।'
          : 'New password must be at least 6 characters.'
      );
      return;
    }

    setPwLoading(true);
    setPwMsg('');

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (signInError) {
      setPwLoading(false);
      setPwMsg(
        lang === 'bn'
          ? 'বর্তমান পাসওয়ার্ড সঠিক নয়।'
          : 'Current password is incorrect.'
      );
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setPwLoading(false);

    if (updateError) {
      setPwMsg(updateError.message);
    } else {
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg(
        lang === 'bn'
          ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।'
          : 'Password changed successfully.'
      );
    }
  }

  /* ===== Avatar resize (300x300 center crop) ===== */
  async function resizeAvatar(file: File): Promise<Blob> {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const size = 300;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(file);
          return;
        }
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            resolve(blob || file);
          },
          'image/jpeg',
          0.85
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.src = url;
    });
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !session || !supabase) return;
    setUploadingAvatar(true);
    try {
      const blob = await resizeAvatar(file);
      const path = `${session.user.id}/avatar_${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: true });

      if (!upErr) {
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
        const publicUrl = urlData?.publicUrl;
        if (publicUrl) {
          await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', session.user.id);
          setAvatarUrl(publicUrl);
          if (onRefresh) await onRefresh();
        }
      } else {
        alert(lang === 'bn' ? 'ছবি আপলোডে সমস্যা হয়েছে: ' + upErr.message : 'Upload error: ' + upErr.message);
      }
    } catch {
      alert(lang === 'bn' ? 'ছবি আপলোডে সমস্যা হয়েছে' : 'Failed to upload image');
    }
    setUploadingAvatar(false);
  }

  async function saveProfile() {
    if (!session || !supabase || !nameInput.trim()) return;
    setLoading(true);
    await supabase.from('profiles').update({ full_name: nameInput.trim() }).eq('id', session.user.id);
    if (setProfileName) setProfileName(nameInput.trim());
    alert(lang === 'bn' ? 'নাম সেভ হয়েছে' : 'Name saved');
    setLoading(false);
  }

  /* ===== Export & Backup ===== */
  function downloadBlob(filename: string, blob: Blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    const headers = ['Date', 'Type', 'Amount', 'Category', 'Member', 'Account', 'Note'];
    const rows = txs.map((x: any) => {
      const c = cats.find((y: any) => y.id === x.category_id);
      const m = members.find((y: any) => y.id === x.member_id);
      const a = accounts.find((y: any) => y.id === x.account_id);
      return [
        x.transaction_date || new Date(x.created_at).toISOString().slice(0, 10),
        x.type === 'income' ? 'Income' : 'Expense',
        Number(x.amount),
        c ? (lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)) : '',
        m?.name || '',
        a?.name || '',
        x.note || ''
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = '\uFEFF' + headers.join(',') + '\n' + rows.join('\n');
    downloadBlob(
      `hisab-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    );
  }

  async function exportBackup() {
    if (!session || !supabase) return;
    setBackupLoading(true);
    try {
      const uid = session.user.id;
      const [tRes, cRes, mRes, aRes, trRes, nRes, rRes, bRes, gRes] = await Promise.all([
        supabase.from('transactions').select('*').eq('user_id', uid),
        supabase.from('categories').select('*').eq('user_id', uid),
        supabase.from('family_members').select('*').eq('user_id', uid),
        supabase.from('accounts').select('*').eq('user_id', uid),
        supabase.from('transfers').select('*').eq('user_id', uid),
        supabase.from('notes').select('*').eq('user_id', uid),
        supabase.from('reminders').select('*').eq('user_id', uid),
        supabase.from('budgets').select('*').eq('user_id', uid),
        supabase.from('savings_goals').select('*').eq('user_id', uid)
      ]);

      const backup = {
        app: 'family-hisab',
        version: 1,
        exported_at: new Date().toISOString(),
        data: {
          transactions: tRes.data || [],
          categories: cRes.data || [],
          family_members: mRes.data || [],
          accounts: aRes.data || [],
          transfers: trRes.data || [],
          notes: nRes.data || [],
          reminders: rRes.data || [],
          budgets: bRes.data || [],
          savings_goals: gRes.data || []
        }
      };

      downloadBlob(
        `family-hisab-backup-${new Date().toISOString().slice(0, 10)}.json`,
        new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      );
    } catch {
      alert(lang === 'bn' ? 'ব্যাকআপ তৈরি করতে সমস্যা হয়েছে' : 'Backup failed');
    }
    setBackupLoading(false);
  }

  async function importBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !session || !supabase) return;

    let parsed: any;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch {
      alert(lang === 'bn' ? 'ফাইলটি সঠিক JSON ব্যাকআপ নয়' : 'Invalid JSON backup file');
      e.target.value = '';
      return;
    }

    if (!parsed?.data) {
      alert(lang === 'bn' ? 'ফাইলটি সঠিক ব্যাকআপ নয়' : 'Not a valid backup file');
      e.target.value = '';
      return;
    }

    const msg =
      lang === 'bn'
        ? 'ব্যাকআপ রিস্টোর করবেন? একই আইডির ডেটা আপডেট হবে এবং নতুনগুলো যোগ হবে।'
        : 'Restore backup? Same-ID records will be updated and new ones added.';
    if (!confirm(msg)) {
      e.target.value = '';
      return;
    }

    setBackupLoading(true);
    const uid = session.user.id;
    const tables = [
      'accounts',
      'categories',
      'family_members',
      'budgets',
      'savings_goals',
      'transfers',
      'transactions',
      'notes',
      'reminders'
    ];

    try {
      for (const table of tables) {
        const rows = parsed.data[table];
        if (!Array.isArray(rows) || rows.length === 0) continue;
        const cleaned = rows.map((r: any) => ({ ...r, user_id: uid }));
        await supabase.from(table).upsert(cleaned);
      }
      if (onRefresh) await onRefresh();
      alert(lang === 'bn' ? 'ব্যাকআপ রিস্টোর সম্পন্ন হয়েছে!' : 'Backup restored successfully!');
    } catch {
      alert(lang === 'bn' ? 'রিস্টোর করতে সমস্যা হয়েছে' : 'Restore failed');
    }
    setBackupLoading(false);
    e.target.value = '';
  }

  async function addMember() {
    if (!session || !memberName.trim() || !supabase) return;
    setLoading(true);
    await supabase.from('family_members').insert({
      user_id: session.user.id,
      name: memberName.trim(),
      relation: memberRel.trim() || null,
      color: '#6366f1',
      is_active: true
    });
    setMemberName('');
    setMemberRel('');
    setShowMember(false);
    await onRefresh();
    setLoading(false);
  }

  async function deleteMember(id: string) {
    if (!supabase) return;
    if (!confirm(lang === 'bn' ? 'সদস্যটি মুছে ফেলবেন?' : 'Remove this member?')) return;
    await supabase.from('family_members').update({ is_active: false }).eq('id', id);
    await onRefresh();
  }

  async function addCategory() {
    if (!session || !catBn.trim() || !supabase) return;
    setLoading(true);
    await supabase.from('categories').insert({
      user_id: session.user.id,
      name_bn: catBn.trim(),
      name_en: catEn.trim() || null,
      type: catType,
      icon: catIcon || '📦',
      color: catType === 'income' ? '#10b981' : '#6366f1',
      is_default: false
    });
    setCatBn('');
    setCatEn('');
    setCatIcon('📦');
    setShowCat(false);
    await onRefresh();
    setLoading(false);
  }

  async function deleteCategory(id: string) {
    if (!supabase) return;
    if (!confirm(lang === 'bn' ? 'ক্যাটাগরি মুছে ফেলবেন?' : 'Delete this category?')) return;
    await supabase.from('categories').delete().eq('id', id);
    await onRefresh();
  }

  async function addAccount() {
    if (!session || !accName.trim() || !supabase) return;
    setLoading(true);
    await supabase.from('accounts').insert({
      user_id: session.user.id,
      name: accName.trim(),
      type: accType,
      balance: Number(accBalance || 0),
      color: accColor,
      is_active: true
    });
    setAccName('');
    setAccBalance('');
    setShowAcc(false);
    await onRefresh();
    setLoading(false);
  }

  async function deleteAccount(id: string) {
    if (!supabase) return;
    if (!confirm(lang === 'bn' ? 'অ্যাকাউন্টটি মুছে ফেলবেন?' : 'Delete this account?')) return;
    await supabase.from('accounts').update({ is_active: false }).eq('id', id);
    await onRefresh();
  }

  function getAccountBalance(accountId: string) {
    const acc = accounts.find((a: any) => a.id === accountId);
    const base = Number(acc?.balance || 0);

    const txNet = txs
      .filter((x: any) => x.account_id === accountId)
      .reduce((s: number, x: any) => s + (x.type === 'income' ? Number(x.amount) : -Number(x.amount)), 0);

    const trIn = transfers
      .filter((tr: any) => tr.to_account_id === accountId)
      .reduce((s: number, tr: any) => s + Number(tr.amount), 0);

    const trOut = transfers
      .filter((tr: any) => tr.from_account_id === accountId)
      .reduce((s: number, tr: any) => s + Number(tr.amount), 0);

    return base + txNet + trIn - trOut;
  }

  return (
    <div className="space-y-4">
      {/* ===== Profile with Avatar ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
          <User size={16} className="text-indigo-500" />
          {t.profile || 'প্রোফাইল'}
        </h3>

        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="avatar"
                className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500 shadow"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold shadow">
                {(nameInput || session?.user?.email || 'U').charAt(0).toUpperCase()}
              </div>
            )}

            <label
              htmlFor="avatarInput"
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center cursor-pointer shadow-md border-2 border-white dark:border-slate-800"
            >
              <Camera size={14} />
            </label>
            <input
              id="avatarInput"
              type="file"
              accept="image/*"
              onChange={uploadAvatar}
              className="hidden"
            />
          </div>

          <div className="flex-1">
            <p className="text-sm font-bold">{nameInput || (lang === 'bn' ? 'আপনার নাম' : 'Your Name')}</p>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{session?.user?.email}</p>
            {uploadingAvatar ? (
              <p className="text-[11px] text-indigo-500 mt-1">
                {lang === 'bn' ? 'ছবি আপলোড হচ্ছে...' : 'Uploading...'}
              </p>
            ) : (
              <p className={`text-[11px] mt-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                {lang === 'bn' ? 'ক্যামেরা আইকনে ক্লিক করে ছবি বদলান' : 'Click camera icon to change photo'}
              </p>
            )}
          </div>
        </div>

        <label className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {t.myInfo || (lang === 'bn' ? 'আমার তথ্য' : 'My Info')}
        </label>
        <div className="flex gap-2 mt-1">
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
            className={`flex-1 px-3 py-2.5 rounded-xl border text-sm ${inputCls}`}
          />
          <button
            onClick={saveProfile}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-1 disabled:opacity-50"
          >
            <Save size={14} /> {t.save || 'সেভ'}
          </button>
        </div>
      </div>

      {/* ===== Change Password ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="space-y-2">
          <label className="text-xs font-medium">
            {lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন' : 'Change Password'}
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder={lang === 'bn' ? 'বর্তমান পাসওয়ার্ড' : 'Current password'}
            className={`w-full px-3 py-2 rounded-xl border text-sm ${inputCls}`}
          />
          <div className="flex gap-2">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={lang === 'bn' ? 'নতুন পাসওয়ার্ড লিখুন' : 'Enter new password'}
              className={`flex-1 px-3 py-2 rounded-xl border text-sm ${inputCls}`}
            />
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={pwLoading}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold disabled:opacity-50"
            >
              {pwLoading ? '...' : lang === 'bn' ? 'পরিবর্তন' : 'Change'}
            </button>
          </div>
          <div className="flex items-center justify-between pt-1">
            {pwMsg ? <p className="text-xs text-indigo-400">{pwMsg}</p> : <span />}
            <a href="/reset-password" className="text-xs text-indigo-300 hover:underline">
              {lang === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
            </a>
          </div>
        </div>
      </div>

      {/* ===== Language & Theme ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3">{t.general || 'সাধারণ'}</h3>

        <div className="flex items-center justify-between py-2.5">
          <div className="flex items-center gap-3">
            <Globe size={18} className="text-indigo-500" />
            <span className="text-sm font-medium">{t.language || 'ভাষা'}</span>
          </div>
          <button
            onClick={() => setLang && setLang(lang === 'bn' ? 'en' : 'bn')}
            className="px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold"
          >
            {lang === 'bn' ? 'বাংলা' : 'English'}
          </button>
        </div>

        <div className={`flex items-center justify-between py-2.5 border-t ${dark ? 'border-slate-700' : 'border-slate-100'}`}>
          <div className="flex items-center gap-3">
            {dark ? <Moon size={18} className="text-indigo-500" /> : <Sun size={18} className="text-amber-500" />}
            <span className="text-sm font-medium">{t.theme || 'থিম'}</span>
          </div>
          <button
            onClick={() => setDark && setDark(!dark)}
            className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
          >
            {dark ? (t.dark || 'ডার্ক') : (t.light || 'লাইট')}
          </button>
        </div>
      </div>

      {/* ===== Export & Backup (নতুন) ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <Download size={16} className="text-indigo-500" />
          {lang === 'bn' ? 'ডেটা এক্সপোর্ট ও ব্যাকআপ' : 'Export & Backup'}
        </h3>

        <div className="space-y-2">
          <button
            onClick={exportCSV}
            className={`w-full py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 ${
              dark ? 'bg-slate-700 border-slate-600 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <FileText size={15} /> {lang === 'bn' ? 'লেনদেন CSV ডাউনলোড' : 'Download Transactions CSV'}
          </button>

          <button
            onClick={exportBackup}
            disabled={backupLoading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download size={15} /> {backupLoading ? (lang === 'bn' ? 'প্রসেস হচ্ছে...' : 'Processing...') : (lang === 'bn' ? 'সম্পূর্ণ ব্যাকআপ (JSON)' : 'Full Backup (JSON)')}
          </button>

          <label
            className={`w-full py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
              dark ? 'bg-emerald-950/40 border-emerald-900 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            <Upload size={15} /> {lang === 'bn' ? 'ব্যাকআপ রিস্টোর (JSON)' : 'Restore Backup (JSON)'}
            <input
              type="file"
              accept="application/json,.json"
              onChange={importBackup}
              className="hidden"
            />
          </label>
        </div>

        <p className={`text-[11px] mt-3 leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {lang === 'bn'
            ? 'CSV ফাইল Excel/Google Sheets-এ খোলে। JSON ব্যাকআপে সব ডেটা (লেনদেন, ক্যাটাগরি, সদস্য, অ্যাকাউন্ট, নোট, রিমাইন্ডার, বাজেট ও সঞ্চয়ের লক্ষ্য) থাকে—নতুন ফোনে বা অন্য অ্যাকাউন্টে রিস্টোর করা যাবে।'
            : 'CSV opens in Excel/Google Sheets. JSON backup includes all data (transactions, categories, members, accounts, notes, reminders, budgets & goals) and can be restored on a new device or another account.'}
        </p>
      </div>

      {/* ===== Accounts ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Wallet size={16} className="text-indigo-500" />
            {t.accounts || (lang === 'bn' ? 'অ্যাকাউন্ট' : 'Accounts')} ({accounts.length})
          </h3>
          <button
            onClick={() => setShowAcc(true)}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <Plus size={12} /> {lang === 'bn' ? 'নতুন' : 'Add Account'}
          </button>
        </div>

        <div className="space-y-2">
          {accounts.map((a: any) => {
            const bal = getAccountBalance(a.id);
            return (
              <div key={a.id} className={`flex items-center justify-between p-2.5 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: (a.color || '#6366f1') + '20' }}
                  >
                    💳
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{a.name}</p>
                    <p className={`text-[10px] capitalize ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {String(a.type || '').replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${bal < 0 ? 'text-rose-500' : ''}`}>
                    ৳{bal.toLocaleString('en-US')}
                  </span>
                  <button
                    onClick={() => deleteAccount(a.id)}
                    className="p-1.5 rounded-lg bg-rose-100 text-rose-600"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== Family Members ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Users size={16} className="text-indigo-500" />
            {t.familyMembers || 'ফ্যামিলি সদস্য'} ({members.length})
          </h3>
          <button
            onClick={() => setShowMember(true)}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <Plus size={12} /> {t.addMember || 'সদস্য'}
          </button>
        </div>

        <div className="space-y-2">
          {members.map((m: any) => (
            <div key={m.id} className={`flex items-center justify-between p-2.5 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: m.color || '#6366f1' }}
                >
                  {m.name?.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{m.name}</p>
                  {m.relation && (
                    <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{m.relation}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => deleteMember(m.id)}
                className="p-1.5 rounded-lg bg-rose-100 text-rose-600"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ===== Categories ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Tag size={16} className="text-indigo-500" />
            {t.categories || 'ক্যাটাগরি'} ({cats.length})
          </h3>
          <button
            onClick={() => setShowCat(true)}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <Plus size={12} /> {t.addCategory || 'ক্যাটাগরি'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {cats.map((c: any) => (
            <span
              key={c.id}
              className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 ${
                dark ? 'bg-slate-700' : 'bg-slate-100'
              }`}
            >
              {c.icon} {lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)}
              <button
                onClick={() => deleteCategory(c.id)}
                className="text-rose-400 ml-1 hover:text-rose-600"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* ===== Logout ===== */}
      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        <LogOut size={16} /> {t.logout || 'লগআউট'}
      </button>

      {/* ===== Add Account Modal ===== */}
      {showAcc && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowAcc(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-lg">
                {lang === 'bn' ? 'নতুন অ্যাকাউন্ট' : 'New Account'}
              </h3>
              <button onClick={() => setShowAcc(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <input
                placeholder={lang === 'bn' ? 'অ্যাকাউন্টের নাম (যেমন: বিকাশ / নগদ / রকেট)' : 'Account name (e.g. bKash / Nagad / Rocket)'}
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <select
                value={accType}
                onChange={(e) => setAccType(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="mobile_banking">
                  {lang === 'bn' ? 'মোবাইল ব্যাংকিং (বিকাশ/নগদ/রকেট)' : 'Mobile Banking (bKash/Nagad/Rocket)'}
                </option>
                <option value="cash">
                  {lang === 'bn' ? 'ক্যাশ / নগদ টাকা' : 'Cash'}
                </option>
                <option value="bank">
                  {lang === 'bn' ? 'ব্যাংক অ্যাকাউন্ট' : 'Bank Account'}
                </option>
              </select>
              <input
                type="number"
                placeholder={lang === 'bn' ? 'ওপেনিং ব্যালেন্স (ঐচ্ছিক)' : 'Opening balance (optional)'}
                value={accBalance}
                onChange={(e) => setAccBalance(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <div className="flex items-center gap-3">
                <label className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {lang === 'bn' ? 'রঙ:' : 'Color:'}
                </label>
                <input
                  type="color"
                  value={accColor}
                  onChange={(e) => setAccColor(e.target.value)}
                  className="w-14 h-10 rounded-xl border cursor-pointer"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAcc(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || (lang === 'bn' ? 'বাতিল' : 'Cancel')}
                </button>
                <button
                  onClick={addAccount}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
                >
                  {loading
                    ? (t.saving || (lang === 'bn' ? 'সেভ হচ্ছে...' : 'Saving...'))
                    : (t.save || (lang === 'bn' ? 'সেভ' : 'Save'))}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== Add Member Modal ===== */}
      {showMember && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowMember(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-lg mb-3">{t.addMember || 'নতুন সদস্য'}</h3>
            <div className="space-y-3">
              <input
                placeholder={t.memberName || 'নাম'}
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <input
                placeholder={t.relation || 'সম্পর্ক (যেমন: স্ত্রী, বাবা)'}
                value={memberRel}
                onChange={(e) => setMemberRel(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowMember(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={addMember}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
                >
                  {loading ? (t.saving || 'সেভ হচ্ছে...') : (t.save || 'সেভ')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== Add Category Modal ===== */}
      {showCat && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowCat(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-lg mb-3">{t.addCategory || 'নতুন ক্যাটাগরি'}</h3>
            <div className="space-y-3">
              <input
                placeholder={t.catNameBn || 'বাংলা নাম'}
                value={catBn}
                onChange={(e) => setCatBn(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <input
                placeholder={t.catNameEn || 'ইংরেজি নাম'}
                value={catEn}
                onChange={(e) => setCatEn(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <select
                value={catType}
                onChange={(e) => setCatType(e.target.value as 'income' | 'expense')}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="expense">{t.expense || 'ব্যয়'}</option>
                <option value="income">{t.income || 'আয়'}</option>
              </select>
              <input
                placeholder={t.icon || 'আইকন (ইমোজি)'}
                value={catIcon}
                onChange={(e) => setCatIcon(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowCat(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={addCategory}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
                >
                  {loading ? (t.saving || 'সেভ হচ্ছে...') : (t.save || 'সেভ')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
