'use client';

import { useState } from 'react';
import { Plus, Trash2, ArrowLeftRight, Target } from 'lucide-react';

export default function GoalsTransferTab(props: any) {
  const {
    goals = [],
    transfers = [],
    accounts = [],
    txs = [],
    session,
    supabase,
    dark,
    lang,
    t,
    onRefresh
  } = props;

  const [showGoal, setShowGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');

  const [showTransfer, setShowTransfer] = useState(false);
  const [trFrom, setTrFrom] = useState('');
  const [trTo, setTrTo] = useState('');
  const [trAmt, setTrAmt] = useState('');
  const [trNote, setTrNote] = useState('');

  const [loading, setLoading] = useState(false);

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';

  // প্রতিটি অ্যাকাউন্টের বর্তমান ব্যালেন্স হিসাব (লেনদেন + ট্রান্সফার)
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

  async function saveGoal() {
    if (!session || !goalTitle.trim() || !goalTarget || Number(goalTarget) <= 0 || !supabase) return;
    setLoading(true);
    const { error } = await supabase.from('savings_goals').insert({
      user_id: session.user.id,
      title: goalTitle.trim(),
      target_amount: Number(goalTarget),
      saved_amount: Number(goalSaved || 0),
      status: 'active',
      color: '#a855f7'
    });
    if (!error) {
      setGoalTitle('');
      setGoalTarget('');
      setGoalSaved('');
      setShowGoal(false);
      await onRefresh();
    }
    setLoading(false);
  }

  async function addMoneyToGoal(g: any) {
    if (!supabase) return;
    const label = lang === 'bn' ? 'কত টাকা যোগ করবেন?' : 'How much to add?';
    const amt = prompt(label);
    if (!amt || isNaN(Number(amt)) || Number(amt) <= 0) return;

    const newSaved = Number(g.saved_amount || 0) + Number(amt);
    const status = newSaved >= Number(g.target_amount) ? 'completed' : 'active';

    await supabase
      .from('savings_goals')
      .update({ saved_amount: newSaved, status })
      .eq('id', g.id);

    await onRefresh();
  }

  async function deleteGoal(id: string) {
    if (!supabase) return;
    const msg = lang === 'bn' ? 'লক্ষ্যটি মুছে ফেলবেন?' : 'Delete this goal?';
    if (!confirm(msg)) return;
    await supabase.from('savings_goals').delete().eq('id', id);
    await onRefresh();
  }

  async function saveTransfer() {
    if (!session || !trFrom || !trTo || !trAmt || Number(trAmt) <= 0 || trFrom === trTo || !supabase) return;
    setLoading(true);
    const { error } = await supabase.from('transfers').insert({
      user_id: session.user.id,
      from_account_id: trFrom,
      to_account_id: trTo,
      amount: Number(trAmt),
      transfer_date: new Date().toISOString().slice(0, 10),
      note: trNote.trim() || null
    });
    if (!error) {
      setTrFrom('');
      setTrTo('');
      setTrAmt('');
      setTrNote('');
      setShowTransfer(false);
      await onRefresh();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      {/* ===== Savings Goals ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Target size={16} className="text-purple-500" />
            {t.goals || (lang === 'bn' ? 'সঞ্চয়ের লক্ষ্য' : 'Savings Goals')} ({goals.length})
          </h3>
          <button
            onClick={() => setShowGoal(true)}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <Plus size={12} /> {t.addGoal || 'লক্ষ্য'}
          </button>
        </div>

        {goals.length === 0 ? (
          <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {lang === 'bn' ? 'এখনো কোনো সঞ্চয়ের লক্ষ্য নেই' : 'No savings goals yet'}
          </p>
        ) : (
          <div className="space-y-4">
            {goals.map((g: any) => {
              const pct = Number(g.target_amount) > 0
                ? Math.min(100, (Number(g.saved_amount || 0) / Number(g.target_amount)) * 100)
                : 0;
              return (
                <div key={g.id} className={`p-3 rounded-xl border ${dark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-100'}`}>
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="text-sm font-bold">{g.title}</p>
                      <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                        ৳{Number(g.saved_amount || 0).toLocaleString('en-US')} / ৳{Number(g.target_amount).toLocaleString('en-US')}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-purple-500">{pct.toFixed(0)}%</span>
                  </div>

                  <div className={`h-2.5 rounded-full overflow-hidden mt-2 ${dark ? 'bg-slate-600' : 'bg-slate-200'}`}>
                    <div className="h-full rounded-full bg-purple-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="flex justify-end items-center gap-2 mt-2">
                    <button
                      onClick={() => addMoneyToGoal(g)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700 font-semibold"
                    >
                      + {t.addMoney || 'টাকা যোগ'}
                    </button>
                    <button
                      onClick={() => deleteGoal(g.id)}
                      className="p-1.5 rounded-lg bg-rose-100 text-rose-600"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== Accounts & Transfers ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <ArrowLeftRight size={16} className="text-indigo-500" />
            {t.transfer || (lang === 'bn' ? 'ট্রান্সফার' : 'Transfer')}
          </h3>
          <button
            onClick={() => setShowTransfer(true)}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <ArrowLeftRight size={12} /> {t.doTransfer || 'ট্রান্সফার'}
          </button>
        </div>

        {/* Account Balances */}
        <div className="space-y-2 mb-4">
          {accounts.map((a: any) => {
            const bal = getAccountBalance(a.id);
            return (
              <div key={a.id} className={`flex justify-between items-center p-3 rounded-xl ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: (a.color || '#6366f1') + '20' }}>
                    💳
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{a.name}</p>
                    <p className={`text-[10px] capitalize ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {String(a.type || '').replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <p className={`text-sm font-bold ${bal < 0 ? 'text-rose-500' : ''}`}>
                  ৳{bal.toLocaleString('en-US')}
                </p>
              </div>
            );
          })}
        </div>

        {/* Recent Transfers */}
        <h4 className={`text-xs font-semibold mb-2 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          {lang === 'bn' ? 'সাম্প্রতিক ট্রান্সফার' : 'Recent Transfers'}
        </h4>
        {transfers.length === 0 ? (
          <p className={`text-xs text-center py-3 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {lang === 'bn' ? 'কোনো ট্রান্সফার নেই' : 'No transfers yet'}
          </p>
        ) : (
          <div className="space-y-2">
            {transfers.slice(0, 10).map((tr: any) => {
              const from = accounts.find((a: any) => a.id === tr.from_account_id);
              const to = accounts.find((a: any) => a.id === tr.to_account_id);
              return (
                <div key={tr.id} className="flex justify-between items-center text-xs py-1.5">
                  <span>
                    {from?.name || '?'} → {to?.name || '?'}
                    {tr.note ? ` (${tr.note})` : ''}
                  </span>
                  <span className="font-bold">৳{Number(tr.amount).toLocaleString('en-US')}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== Add Goal Modal ===== */}
      {showGoal && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowGoal(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-lg mb-3">{t.addGoal || 'নতুন লক্ষ্য'}</h3>
            <div className="space-y-3">
              <input
                placeholder={t.goalTitle || 'লক্ষ্যের নাম (যেমন: নতুন ফোন)'}
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <input
                type="number"
                placeholder={t.targetAmount || 'লক্ষ্য পরিমাণ (৳)'}
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <input
                type="number"
                placeholder={t.savedAmount || 'শুরুতেই সঞ্চিত পরিমাণ (ঐচ্ছিক)'}
                value={goalSaved}
                onChange={(e) => setGoalSaved(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowGoal(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={saveGoal}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
                >
                  {loading ? (t.saving || 'সেভ হচ্ছে...') : (t.save || 'সেভ করুন')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== Add Transfer Modal ===== */}
      {showTransfer && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowTransfer(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-lg mb-3">{t.transfer || 'ট্রান্সফার'}</h3>
            <div className="space-y-3">
              <select
                value={trFrom}
                onChange={(e) => setTrFrom(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="">{t.fromAccount || 'যে অ্যাকাউন্ট থেকে'}</option>
                {accounts.map((a: any) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>

              <select
                value={trTo}
                onChange={(e) => setTrTo(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="">{t.toAccount || 'যে অ্যাকাউন্টে'}</option>
                {accounts.map((a: any) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>

              <input
                type="number"
                placeholder={t.transferAmount || 'পরিমাণ (৳)'}
                value={trAmt}
                onChange={(e) => setTrAmt(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />

              <input
                placeholder={t.noteOptional || 'নোট (ঐচ্ছিক)'}
                value={trNote}
                onChange={(e) => setTrNote(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowTransfer(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={saveTransfer}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
                >
                  {loading ? (t.saving || 'সেভ হচ্ছে...') : (t.doTransfer || 'ট্রান্সফার করুন')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
