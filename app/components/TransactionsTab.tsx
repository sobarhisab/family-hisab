'use client';

import { useState } from 'react';
import { Search, Eye, Edit3, Trash2, X, Camera } from 'lucide-react';
import { autoCropImage } from '../helpers';

export default function TransactionsTab(props: any) {
  const { txs, cats, members, accounts, session, supabase, dark, lang, t, onRefresh } = props;

  const [searchQ, setSearchQ] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTx, setEditingTx] = useState<any>(null);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmt, setTxAmt] = useState('');
  const [txCat, setTxCat] = useState('');
  const [txMember, setTxMember] = useState('');
  const [txAccount, setTxAccount] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [txNote, setTxNote] = useState('');
  const [voucher, setVoucher] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState('');
  const [processingImg, setProcessingImg] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voucherUrl, setVoucherUrl] = useState<string | null>(null);

  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';
  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';

  const filteredTxs = txs.filter((x: any) => {
    const okType = filterType === 'all' || x.type === filterType;
    const okSearch = !searchQ || (x.note || '').toLowerCase().includes(searchQ.toLowerCase());
    return okType && okSearch;
  });

  function openNew() {
    setEditingTx(null);
    setTxType('expense');
    setTxAmt('');
    setTxCat('');
    setTxMember('');
    setTxAccount('');
    setTxDate(new Date().toISOString().slice(0, 10));
    setTxNote('');
    setVoucher(null);
    setVoucherPreview('');
    setShowModal(true);
  }

  function openEdit(x: any) {
    setEditingTx(x);
    setTxType(x.type);
    setTxAmt(String(x.amount));
    setTxCat(x.category_id || '');
    setTxMember(x.member_id || '');
    setTxAccount(x.account_id || '');
    setTxDate(x.transaction_date || new Date().toISOString().slice(0, 10));
    setTxNote(x.note || '');
    setVoucher(null);
    setVoucherPreview('');
    setShowModal(true);
  }

  async function pickVoucher(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingImg(true);
    try {
      const { blob, dataUrl } = await autoCropImage(file);
      const cropped = new File([blob], file.name.replace(/\.[^.]+$/, '') + '_cropped.jpg', { type: 'image/jpeg' });
      setVoucher(cropped);
      setVoucherPreview(dataUrl);
    } catch {
      setVoucher(file);
      setVoucherPreview(URL.createObjectURL(file));
    }
    setProcessingImg(false);
  }

  async function saveTx() {
    if (!session || !txAmt || Number(txAmt) <= 0 || !supabase) return;
    setLoading(true);

    let voucherPath = editingTx?.voucher_path || null;
    if (voucher) {
      const path = `${session.user.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage.from('vouchers').upload(path, voucher);
      if (!upErr) voucherPath = path;
    }

    const payload = {
      user_id: session.user.id,
      type: txType,
      amount: Number(txAmt),
      category_id: txCat || null,
      member_id: txMember || null,
      account_id: txAccount || null,
      transaction_date: txDate,
      note: txNote || null,
      voucher_path: voucherPath
    };

    if (editingTx) {
      await supabase.from('transactions').update(payload).eq('id', editingTx.id);
    } else {
      await supabase.from('transactions').insert(payload);
    }

    setShowModal(false);
    setEditingTx(null);
    setTxAmt('');
    setTxNote('');
    setVoucher(null);
    setVoucherPreview('');
    await onRefresh();
    setLoading(false);
  }

  async function deleteTx(id: string) {
    if (!supabase) return;
    const msg = lang === 'bn' ? 'লেনদেনটি মুছে ফেলবেন?' : 'Delete transaction?';
    if (!confirm(msg)) return;
    await supabase.from('transactions').delete().eq('id', id);
    await onRefresh();
  }

  async function viewVoucher(path: string) {
    if (!supabase || !path) return;
    const { data } = await supabase.storage.from('vouchers').createSignedUrl(path, 60);
    if (data?.signedUrl) setVoucherUrl(data.signedUrl);
  }

  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex gap-2">
        <div className={`flex-1 flex items-center gap-2 px-3 rounded-xl border ${inputCls}`}>
          <Search size={14} className="text-slate-400" />
          <input
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder={t.searchTx}
            className="w-full py-2.5 bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className={`px-3 py-2.5 rounded-xl border text-sm ${inputCls}`}
        >
          <option value="all">{t.filterAll}</option>
          <option value="income">{t.income}</option>
          <option value="expense">{t.expense}</option>
        </select>
      </div>

      {/* Add button */}
      <button
        onClick={openNew}
        className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
      >
        + {t.addTx}
      </button>

      {/* List */}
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
                  <div className="flex items-center gap-1.5">
                    <p className={`text-sm font-bold mr-1 ${x.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {x.type === 'income' ? '+' : '−'}৳{Number(x.amount).toLocaleString('en-US')}
                    </p>
                    {x.voucher_path && (
                      <button onClick={() => viewVoucher(x.voucher_path)} className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600">
                        <Eye size={13} />
                      </button>
                    )}
                    <button onClick={() => openEdit(x)} className={`p-1.5 rounded-lg ${dark ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-700'}`}>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className={`rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto ${dark ? 'bg-slate-800' : 'bg-white'}`} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">{editingTx ? t.editTx : t.addTx}</h3>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTxType('expense')}
                  className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'expense' ? 'bg-rose-500 text-white' : (dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}`}
                >
                  {t.expense}
                </button>
                <button
                  onClick={() => setTxType('income')}
                  className={`py-2.5 rounded-xl text-sm font-semibold ${txType === 'income' ? 'bg-emerald-500 text-white' : (dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}`}
                >
                  {t.income}
                </button>
              </div>

              <input
                type="number"
                placeholder={t.amount}
                value={txAmt}
                onChange={e => setTxAmt(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />

              <select value={txCat} onChange={e => setTxCat(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.selectCat}</option>
                {cats.filter((c: any) => c.type === txType).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.icon} {lang === 'bn' ? c.name_bn : (c.name_en || c.name_bn)}</option>
                ))}
              </select>

              <select value={txMember} onChange={e => setTxMember(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.whoSpent}</option>
                {members.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>

              <select value={txAccount} onChange={e => setTxAccount(e.target.value)} className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}>
                <option value="">{t.account}</option>
                {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>

              <div>
                <label className={`text-xs mb-1 block ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.date}</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={e => setTxDate(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
                />
              </div>

              <input
                placeholder={t.noteOptional}
                value={txNote}
                onChange={e => setTxNote(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />

              <div className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer ${dark ? 'border-slate-600' : 'border-slate-200'}`}>
                <input type="file" accept="image/*" capture="environment" onChange={pickVoucher} className="hidden" id="voucherInputA1" />
                <label htmlFor="voucherInputA1" className="cursor-pointer">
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

              <button
                onClick={saveTx}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50"
              >
                {loading ? t.saving : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Voucher Viewer Modal */}
      {voucherUrl && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setVoucherUrl(null)}>
          <div className="max-w-lg w-full" onClick={e => e.stopPropagation()}>
            <img src={voucherUrl} alt="voucher" className="w-full rounded-2xl" />
            <button
              onClick={() => setVoucherUrl(null)}
              className="mt-3 w-full py-3 rounded-xl bg-white/20 text-white font-semibold"
            >
              ✕ {t.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
