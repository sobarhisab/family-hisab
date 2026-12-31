'use client';

import { useState, useEffect } from 'react';
import { User, Users, Tag, Wallet, Globe, Moon, Sun, LogOut, Plus, Trash2, Save } from 'lucide-react';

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

  useEffect(() => {
    setNameInput(profileName);
  }, [profileName]);

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';

  async function saveProfile() {
    if (!session || !supabase || !nameInput.trim()) return;
    setLoading(true);
    await supabase.from('profiles').update({ full_name: nameInput.trim() }).eq('id', session.user.id);
    if (setProfileName) setProfileName(nameInput.trim());
    alert(lang === 'bn' ? 'নাম সেভ হয়েছে' : 'Name saved');
    setLoading(false);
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
      {/* ===== Profile ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <User size={16} className="text-indigo-500" />
          {t.profile || 'প্রোফাইল'}
        </h3>

        <label className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {t.myInfo || 'আমার তথ্য'}
        </label>
        <div className="flex gap-2 mt-1">
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder={t.myInfo || 'আপনার নাম'}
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
        <p className={`text-xs mt-2 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {session?.user?.email}
        </p>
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

      {/* ===== Accounts ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <Wallet size={16} className="text-indigo-500" />
          {t.accounts || 'অ্যাকাউন্ট'} ({accounts.length})
        </h3>

        <div className="space-y-2">
          {accounts.map((a: any) => {
            const bal = getAccountBalance(a.id);
            return (
              <div key={a.id} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: (a.color || '#6366f1') + '20' }}
                  >
                    💳
                  </div>
                  <div>
                    <p className="text-sm font-medium">{a.name}</p>
                    <p className={`text-[10px] capitalize ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {String(a.type || '').replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${bal < 0 ? 'text-rose-500' : ''}`}>
                  ৳{bal.toLocaleString('en-US')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== Logout ===== */}
      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        <LogOut size={16} /> {t.logout || 'লগআউট'}
      </button>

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
