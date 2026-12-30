'use client';

import { useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, FileText } from 'lucide-react';

export default function ReportsTab(props: any) {
  const { txs = [], cats = [], members = [], dark, lang, t } = props;
  const [range, setRange] = useState<'daily' | 'monthly' | 'yearly'>('monthly');

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';

  const now = new Date();

  const filteredTxs = txs.filter((x: any) => {
    const d = new Date(x.transaction_date || x.created_at);
    if (range === 'daily') {
      return d.toDateString() === now.toDateString();
    }
    if (range === 'monthly') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    return d.getFullYear() === now.getFullYear();
  });

  const totalIncome = filteredTxs
    .filter((x: any) => x.type === 'income')
    .reduce((s: number, x: any) => s + Number(x.amount), 0);

  const totalExpense = filteredTxs
    .filter((x: any) => x.type === 'expense')
    .reduce((s: number, x: any) => s + Number(x.amount), 0);

  const net = totalIncome - totalExpense;

  // ক্যাটাগরি অনুযায়ী খরচের হিসাব
  const catMap: Record<string, any> = {};
  filteredTxs
    .filter((x: any) => x.type === 'expense')
    .forEach((x: any) => {
      const c = cats.find((y: any) => y.id === x.category_id);
      const key = c?.id || 'other';
      if (!catMap[key]) {
        catMap[key] = {
          name: lang === 'bn' ? (c?.name_bn || 'অন্যান্য') : (c?.name_en || c?.name_bn || 'Other'),
          icon: c?.icon || '📦',
          color: c?.color || '#6366f1',
          total: 0
        };
      }
      catMap[key].total += Number(x.amount);
    });

  const catBreakdown = Object.values(catMap).sort((a: any, b: any) => b.total - a.total);

  // সদস্য অনুযায়ী খরচের হিসাব
  const memberMap: Record<string, any> = {};
  filteredTxs
    .filter((x: any) => x.type === 'expense')
    .forEach((x: any) => {
      const m = members.find((y: any) => y.id === x.member_id);
      const key = m?.id || 'general';
      if (!memberMap[key]) {
        memberMap[key] = {
          name: m?.name || (lang === 'bn' ? 'সাধারণ' : 'General'),
          color: m?.color || '#64748b',
          total: 0
        };
      }
      memberMap[key].total += Number(x.amount);
    });

  const memberBreakdown = Object.values(memberMap).sort((a: any, b: any) => b.total - a.total);

  return (
    <div className="space-y-4">
      {/* Range Selector */}
      <div className="flex gap-2">
        {(['daily', 'monthly', 'yearly'] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
              range === r
                ? 'bg-indigo-600 text-white'
                : dark
                ? 'bg-slate-800 text-slate-300 border border-slate-700'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {r === 'daily'
              ? (t.daily || 'দৈনিক')
              : r === 'monthly'
              ? (t.monthly || 'মাসিক')
              : (t.yearlyR || t.yearly || 'বার্ষিক')}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-2">
        <div className={`p-3 rounded-2xl border ${dark ? 'bg-emerald-950/50 border-emerald-900' : 'bg-emerald-50 border-emerald-100'}`}>
          <div className="flex items-center gap-1 text-emerald-600 mb-1">
            <TrendingUp size={13} />
            <span className="text-[10px] font-medium">{t.totalIncome || 'মোট আয়'}</span>
          </div>
          <p className="text-sm font-bold text-emerald-600">৳{totalIncome.toLocaleString('en-US')}</p>
        </div>

        <div className={`p-3 rounded-2xl border ${dark ? 'bg-rose-950/50 border-rose-900' : 'bg-rose-50 border-rose-100'}`}>
          <div className="flex items-center gap-1 text-rose-600 mb-1">
            <TrendingDown size={13} />
            <span className="text-[10px] font-medium">{t.totalExpense || 'মোট ব্যয়'}</span>
          </div>
          <p className="text-sm font-bold text-rose-600">৳{totalExpense.toLocaleString('en-US')}</p>
        </div>

        <div className={`p-3 rounded-2xl border ${dark ? 'bg-indigo-950/50 border-indigo-900' : 'bg-indigo-50 border-indigo-100'}`}>
          <div className="flex items-center gap-1 text-indigo-600 mb-1">
            <Wallet size={13} />
            <span className="text-[10px] font-medium">{t.net || 'নেট'}</span>
          </div>
          <p className={`text-sm font-bold ${net >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
            ৳{net.toLocaleString('en-US')}
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <FileText size={15} className="text-indigo-500" />
          {lang === 'bn' ? 'ক্যাটাগরি অনুযায়ী খরচ' : 'Expense by Category'}
        </h3>

        {catBreakdown.length === 0 ? (
          <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {lang === 'bn' ? 'এই সময়ে কোনো খরচ নেই' : 'No expenses in this period'}
          </p>
        ) : (
          <div className="space-y-3">
            {catBreakdown.map((c: any, i: number) => {
              const pct = totalExpense > 0 ? (c.total / totalExpense) * 100 : 0;
              return (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{c.icon} {c.name}</span>
                    <span className="font-bold">
                      ৳{c.total.toLocaleString('en-US')} ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Member Breakdown */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3">
          {lang === 'bn' ? 'সদস্য অনুযায়ী খরচ' : 'Expense by Member'}
        </h3>

        {memberBreakdown.length === 0 ? (
          <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {lang === 'bn' ? 'কোনো তথ্য নেই' : 'No data'}
          </p>
        ) : (
          <div className="space-y-2">
            {memberBreakdown.map((m: any, i: number) => (
              <div key={i} className="flex justify-between items-center text-xs py-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: m.color }} />
                  <span className="font-medium">{m.name}</span>
                </div>
                <span className="font-bold">৳{m.total.toLocaleString('en-US')}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transactions in Range */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3">
          {lang === 'bn' ? 'এই সময়ের লেনদেন' : 'Transactions in this period'} ({filteredTxs.length})
        </h3>

        {filteredTxs.length === 0 ? (
          <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {t.noTxAll || 'কোনো লেনদেন নেই'}
          </p>
        ) : (
          <div className="space-y-2">
            {filteredTxs.slice(0, 30).map((x: any) => {
              const c = cats.find((y: any) => y.id === x.category_id);
              return (
                <div
                  key={x.id}
                  className={`flex justify-between items-center py-2 border-b ${dark ? 'border-slate-700' : 'border-slate-100'}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{c?.icon || '📦'}</span>
                    <div>
                      <p className="text-xs font-semibold">
                        {lang === 'bn' ? (c?.name_bn || 'অন্যান্য') : (c?.name_en || c?.name_bn || 'Other')}
                      </p>
                      <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {x.transaction_date || new Date(x.created_at).toLocaleDateString()}
                        {x.note ? ' · ' + x.note : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold ${x.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {x.type === 'income' ? '+' : '−'}৳{Number(x.amount).toLocaleString('en-US')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
