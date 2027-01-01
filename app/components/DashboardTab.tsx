'use client';

import { useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

export default function DashboardTab(props: any) {
  const { txs, cats, members, dark, lang, t } = props;
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';

  const totalIncome = txs
    .filter((x: any) => x.type === 'income')
    .reduce((s: number, x: any) => s + Number(x.amount), 0);
  const totalExpense = txs
    .filter((x: any) => x.type === 'expense')
    .reduce((s: number, x: any) => s + Number(x.amount), 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

  const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const monthTxs = txs.filter((x: any) => {
    const d = new Date(x.transaction_date || x.created_at);
    return d.getMonth() === selectedMonth;
  });

  const expenseCats = cats
    .filter((c: any) => c.type === 'expense')
    .map((c: any) => ({
      ...c,
      total: monthTxs
        .filter((x: any) => x.category_id === c.id && x.type === 'expense')
        .reduce((s: number, x: any) => s + Number(x.amount), 0)
    }))
    .filter((c: any) => c.total > 0)
    .sort((a: any, b: any) => b.total - a.total);

  const pieData = expenseCats.map((c: any) => ({
    name: lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn),
    value: c.total,
    color: c.color
  }));

  function getBarData() {
    if (chartMode === 'weekly') {
      const days = ['W1', 'W2', 'W3', 'W4'];
      const curMonth = new Date().getMonth();
      return days.map((d, i) => {
        const inc = txs
          .filter((x: any) => {
            const dt = new Date(x.transaction_date || x.created_at);
            const week = Math.min(3, Math.floor((dt.getDate() - 1) / 7));
            return x.type === 'income' && dt.getMonth() === curMonth && week === i;
          })
          .reduce((s: number, x: any) => s + Number(x.amount), 0);
        const exp = txs
          .filter((x: any) => {
            const dt = new Date(x.transaction_date || x.created_at);
            const week = Math.min(3, Math.floor((dt.getDate() - 1) / 7));
            return x.type === 'expense' && dt.getMonth() === curMonth && week === i;
          })
          .reduce((s: number, x: any) => s + Number(x.amount), 0);
        return { name: d, income: inc, expense: exp };
      });
    }
    if (chartMode === 'yearly') {
      const curYear = new Date().getFullYear();
      return [String(curYear - 1), String(curYear), String(curYear + 1)].map(yStr => {
        const y = Number(yStr);
        return {
          name: yStr,
          income: txs
            .filter((x: any) => x.type === 'income' && new Date(x.transaction_date || x.created_at).getFullYear() === y)
            .reduce((s: number, x: any) => s + Number(x.amount), 0),
          expense: txs
            .filter((x: any) => x.type === 'expense' && new Date(x.transaction_date || x.created_at).getFullYear() === y)
            .reduce((s: number, x: any) => s + Number(x.amount), 0)
        };
      });
    }
    const curYear = new Date().getFullYear();
    return monthsList.map((m, i) => ({
      name: m,
      income: txs
        .filter((x: any) => x.type === 'income' && new Date(x.transaction_date || x.created_at).getFullYear() === curYear && new Date(x.transaction_date || x.created_at).getMonth() === i)
        .reduce((s: number, x: any) => s + Number(x.amount), 0),
      expense: txs
        .filter((x: any) => x.type === 'expense' && new Date(x.transaction_date || x.created_at).getFullYear() === curYear && new Date(x.transaction_date || x.created_at).getMonth() === i)
        .reduce((s: number, x: any) => s + Number(x.amount), 0)
    }));
  }

  const barData = getBarData();

  return (
    <div className="space-y-4">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute right-6 bottom-4 w-16 h-16 bg-white/10 rounded-full" />
        <p className="text-indigo-100 text-xs">{t.totalBalance}</p>
        <h2 className="text-3xl font-bold mt-1">৳{netBalance.toLocaleString('en-US')}</h2>
        <div className="flex gap-3 mt-5 text-xs relative z-10 flex-wrap">
          <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full">
            <TrendingUp size={13} /> {t.income}: ৳{totalIncome.toLocaleString('en-US')}
          </div>
          <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full">
            <TrendingDown size={13} /> {t.expense}: ৳{totalExpense.toLocaleString('en-US')}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-2xl p-4 border ${dark ? 'bg-blue-950/50 border-blue-900' : 'bg-blue-50 border-blue-100'}`}>
          <div className="flex items-center gap-2">
            <Wallet size={16} className={dark ? 'text-blue-300' : 'text-blue-600'} />
            <p className={`text-xs font-medium ${dark ? 'text-blue-300' : 'text-blue-700'}`}>{t.netSavings}</p>
          </div>
          <p className={`text-xl font-bold mt-2 ${dark ? 'text-blue-100' : 'text-blue-900'}`}>৳{netBalance.toLocaleString('en-US')}</p>
          <p className={`text-xs mt-1 ${dark ? 'text-blue-400' : 'text-blue-600'}`}>{savingsRate.toFixed(2)}%</p>
        </div>

        <div className={`rounded-2xl p-4 border ${dark ? 'bg-purple-950/50 border-purple-900' : 'bg-purple-50 border-purple-100'}`}>
          <div className="flex items-center gap-2">
            <Target size={16} className={dark ? 'text-purple-300' : 'text-purple-600'} />
            <p className={`text-xs font-medium ${dark ? 'text-purple-300' : 'text-purple-700'}`}>{t.txCount}</p>
          </div>
          <p className={`text-xl font-bold mt-2 ${dark ? 'text-purple-100' : 'text-purple-900'}`}>{txs.length}</p>
          <p className={`text-xs mt-1 ${dark ? 'text-purple-400' : 'text-purple-600'}`}>{t.totalEntries}</p>
        </div>
      </div>

      {/* Income vs Expense Bar Chart */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <h3 className="font-bold text-sm mb-3">{t.incomeVsExpense}</h3>
        <div className="flex gap-2 mb-4">
          {(['weekly', 'monthly', 'yearly'] as const).map(m => (
            <button
              key={m}
              onClick={() => setChartMode(m)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                chartMode === m
                  ? 'bg-indigo-600 text-white'
                  : dark
                  ? 'bg-slate-700 text-slate-300'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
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
              <Tooltip
                contentStyle={{
                  background: dark ? '#1e293b' : '#fff',
                  border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'),
                  borderRadius: 12,
                  fontSize: 12
                }}
              />
              <Bar dataKey="income" fill="#2563eb" radius={[4, 4, 0, 0]} name={t.income} />
              <Bar dataKey="expense" fill="#9333ea" radius={[4, 4, 0, 0]} name={t.expense} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-center gap-5 mt-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> {t.income}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" /> {t.expense}
          </div>
        </div>
      </div>

      {/* Expense Breakdown Donut */}
      {pieData.length > 0 && (
        <div className={`rounded-2xl p-4 border ${cardCls}`}>
          <div className="flex justify-between items-center mb-2">
            <div>
              <h3 className="font-bold text-sm">{t.expenseBreakdown}</h3>
              <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>BDT · {monthsList[selectedMonth]}</p>
            </div>
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(Number(e.target.value))}
              className={`text-xs px-2 py-1 rounded-lg border ${
                dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200'
              }`}
            >
              {monthsList.map((m, i) => (
                <option key={i} value={i}>{m}</option>
              ))}
            </select>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                >
                  {pieData.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: any) => `৳${Number(v).toLocaleString('en-US')}`}
                  contentStyle={{
                    background: dark ? '#1e293b' : '#fff',
                    border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'),
                    borderRadius: 12,
                    fontSize: 12
                  }}
                />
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

      {/* Recent Transactions */}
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
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                      style={{ background: (c?.color || '#6366f1') + '20' }}
                    >
                      {c?.icon || '📦'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {lang === 'bn' ? (c?.name_bn || 'অন্যান্য') : (c?.name_en || c?.name_bn || 'Other')}
                      </p>
                      <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {m?.name || ''} {x.note ? '· ' + x.note : ''}
                      </p>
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
    </div>
  );
}
