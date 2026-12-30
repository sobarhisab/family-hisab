'use client';

import { useState } from 'react';
import { Plus, Trash2, Bell } from 'lucide-react';

export default function BudgetTab(props: any) {
  const { budgets = [], cats = [], txs = [], session, supabase, dark, lang, t, onRefresh } = props;

  const [showAdd, setShowAdd] = useState(false);
  const [budgetCat, setBudgetCat] = useState('');
  const [budgetAmt, setBudgetAmt] = useState('');
  const [loading, setLoading] = useState(false);

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';

  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();

  const monthBudgets = budgets.filter(
    (b: any) => Number(b.month) === curMonth && Number(b.year) === curYear
  );

  const enriched = monthBudgets.map((b: any) => {
    const cat = cats.find((c: any) => c.id === b.category_id);
    const spent = txs
      .filter((x: any) => {
        if (x.category_id !== b.category_id || x.type !== 'expense') return false;
        const d = new Date(x.transaction_date || x.created_at);
        return d.getMonth() + 1 === curMonth && d.getFullYear() === curYear;
      })
      .reduce((s: number, x: any) => s + Number(x.amount), 0);

    const amount = Number(b.amount) || 0;
    const pct = amount > 0 ? (spent / amount) * 100 : 0;
    return { ...b, cat, spent, amount, pct };
  });

  const alerts = enriched.filter((b: any) => b.pct >= 80);

  async function saveBudget() {
    if (!session || !budgetCat || !budgetAmt || Number(budgetAmt) <= 0 || !supabase) return;
    setLoading(true);
    const { error } = await supabase.from('budgets').upsert(
      {
        user_id: session.user.id,
        category_id: budgetCat,
        amount: Number(budgetAmt),
        month: curMonth,
        year: curYear
      },
      { onConflict: 'user_id,category_id,month,year' }
    );
    if (!error) {
      setBudgetCat('');
      setBudgetAmt('');
      setShowAdd(false);
      await onRefresh();
    }
    setLoading(false);
  }

  async function deleteBudget(id: string) {
    if (!supabase) return;
    const msg = lang === 'bn' ? 'বাজেটটি মুছে ফেলবেন?' : 'Delete this budget?';
    if (!confirm(msg)) return;
    await supabase.from('budgets').delete().eq('id', id);
    await onRefresh();
  }

  return (
    <div className="space-y-4">
      {/* Warning Banner */}
      {alerts.length > 0 && (
        <div className="bg-rose-500 text-white rounded-2xl p-3 text-xs font-semibold flex items-center gap-2">
          <Bell size={15} />
          <span>
            {alerts[0].pct >= 100
              ? `${t.exceeded || 'বাজেট ছাড়িয়ে গেছে!'} (${alerts[0].cat?.name_bn || ''})`
              : `${t.warning || 'বাজেটের ৮০% শেষ!'} (${alerts[0].cat?.name_bn || ''})`}
          </span>
        </div>
      )}

      {/* Add Budget Button */}
      <button
        onClick={() => setShowAdd(true)}
        className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
      >
        <Plus size={16} /> {t.addBudget || 'বাজেট যোগ করুন'}
      </button>

      {/* Budget List */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-4">
          {t.budgets || 'বাজেট'} ({enriched.length})
        </h3>

        {enriched.length === 0 ? (
          <p className={`text-xs text-center py-8 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {lang === 'bn' ? 'এই মাসে কোনো বাজেট সেট করা নেই' : 'No budgets set for this month'}
          </p>
        ) : (
          <div className="space-y-4">
            {enriched.map((b: any) => {
              const barColor = b.pct >= 100 ? '#f43f5e' : b.pct >= 80 ? '#f59e0b' : '#10b981';
              return (
                <div key={b.id}>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-semibold flex items-center gap-1.5">
                      {b.cat?.icon || '📦'} {lang === 'bn' ? (b.cat?.name_bn || 'অন্যান্য') : (b.cat?.name_en || b.cat?.name_bn)}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">
                        ৳{b.spent.toLocaleString('en-US')} / ৳{b.amount.toLocaleString('en-US')}
                      </span>
                      <button
                        onClick={() => deleteBudget(b.id)}
                        className="p-1 rounded-lg bg-rose-100 text-rose-600"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className={`h-2.5 rounded-full overflow-hidden ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, b.pct)}%`,
                        background: barColor
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-1 text-[11px] text-slate-400">
                    <span>{b.pct >= 100 ? '১০০%+ শেষ' : `${b.pct.toFixed(0)}% ব্যবহৃত`}</span>
                    <span>বাকি: ৳{Math.max(0, b.amount - b.spent).toLocaleString('en-US')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Budget Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-lg mb-3">{t.addBudget || 'বাজেট যোগ করুন'}</h3>
            <div className="space-y-3">
              <select
                value={budgetCat}
                onChange={(e) => setBudgetCat(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              >
                <option value="">{t.selectCat || 'ক্যাটাগরি বাছুন'}</option>
                {cats
                  .filter((c: any) => c.type === 'expense')
                  .map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.icon} {lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)}
                    </option>
                  ))}
              </select>

              <input
                type="number"
                placeholder={t.budgetLimit || 'মাসিক সীমা (৳)'}
                value={budgetAmt}
                onChange={(e) => setBudgetAmt(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAdd(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={saveBudget}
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
    </div>
  );
}
