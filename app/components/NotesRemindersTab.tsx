'use client';

import { useState } from 'react';
import { Plus, Trash2, Edit3, Pin, Bell, Check, X } from 'lucide-react';

export default function NotesRemindersTab(props: any) {
  const { notes = [], reminders = [], session, supabase, dark, lang, t, onRefresh } = props;

  const [showNote, setShowNote] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteTag, setNoteTag] = useState('');
  const [noteColor, setNoteColor] = useState('#fbbf24');

  const [showReminder, setShowReminder] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remMsg, setRemMsg] = useState('');
  const [remDate, setRemDate] = useState('');
  const [remRepeat, setRemRepeat] = useState('once');

  const [loading, setLoading] = useState(false);

  const cardCls = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
  const inputCls = dark ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-200';

  /* ---------- Notes ---------- */
  function openNewNote() {
    setEditingNote(null);
    setNoteTitle('');
    setNoteText('');
    setNoteTag('');
    setNoteColor('#fbbf24');
    setShowNote(true);
  }

  function openEditNote(n: any) {
    setEditingNote(n);
    setNoteTitle(n.title || '');
    setNoteText(n.content || '');
    setNoteTag(n.tag || '');
    setNoteColor(n.color || '#fbbf24');
    setShowNote(true);
  }

  async function saveNote() {
    if (!session || !noteText.trim() || !supabase) return;
    setLoading(true);
    if (editingNote) {
      await supabase
        .from('notes')
        .update({
          title: noteTitle.trim() || null,
          content: noteText.trim(),
          tag: noteTag.trim() || null,
          color: noteColor
        })
        .eq('id', editingNote.id);
    } else {
      await supabase.from('notes').insert({
        user_id: session.user.id,
        title: noteTitle.trim() || null,
        content: noteText.trim(),
        tag: noteTag.trim() || null,
        color: noteColor,
        is_pinned: false
      });
    }
    setShowNote(false);
    setEditingNote(null);
    await onRefresh();
    setLoading(false);
  }

  async function togglePin(n: any) {
    if (!supabase) return;
    await supabase.from('notes').update({ is_pinned: !n.is_pinned }).eq('id', n.id);
    await onRefresh();
  }

  async function deleteNote(id: string) {
    if (!supabase) return;
    const msg = lang === 'bn' ? 'নোটটি মুছে ফেলবেন?' : 'Delete this note?';
    if (!confirm(msg)) return;
    await supabase.from('notes').delete().eq('id', id);
    await onRefresh();
  }

  /* ---------- Reminders ---------- */
  async function saveReminder() {
    if (!session || !remTitle.trim() || !remDate || !supabase) return;
    setLoading(true);
    await supabase.from('reminders').insert({
      user_id: session.user.id,
      title: remTitle.trim(),
      message: remMsg.trim() || null,
      remind_at: new Date(remDate).toISOString(),
      repeat_rule: remRepeat,
      status: 'pending'
    });
    setRemTitle('');
    setRemMsg('');
    setRemDate('');
    setRemRepeat('once');
    setShowReminder(false);
    await onRefresh();
    setLoading(false);
  }

  async function completeReminder(id: string) {
    if (!supabase) return;
    await supabase.from('reminders').update({ status: 'sent' }).eq('id', id);
    await onRefresh();
  }

  async function deleteReminder(id: string) {
    if (!supabase) return;
    const msg = lang === 'bn' ? 'রিমাইন্ডারটি মুছে ফেলবেন?' : 'Delete this reminder?';
    if (!confirm(msg)) return;
    await supabase.from('reminders').delete().eq('id', id);
    await onRefresh();
  }

  const sortedNotes = [...notes].sort((a: any, b: any) => Number(b.is_pinned) - Number(a.is_pinned));

  return (
    <div className="space-y-4">
      {/* ===== Notebook ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-sm">
            {t.notebook || 'নোটবুক'} ({notes.length})
          </h3>
          <button
            onClick={openNewNote}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <Plus size={12} /> {t.newNote || 'নোট'}
          </button>
        </div>

        {sortedNotes.length === 0 ? (
          <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {t.noNotes || 'কোনো নোট নেই'}
          </p>
        ) : (
          <div className="space-y-3">
            {sortedNotes.map((n: any) => (
              <div
                key={n.id}
                className={`p-4 rounded-xl border-l-4 relative ${dark ? 'bg-slate-700/40' : 'bg-amber-50'}`}
                style={{ borderLeftColor: n.color || '#fbbf24' }}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1">
                    {n.title && <p className="text-sm font-bold mb-1">{n.title}</p>}
                    <p className="text-sm whitespace-pre-wrap">{n.content}</p>
                    <div className="flex items-center flex-wrap gap-2 mt-2">
                      {n.tag && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${dark ? 'bg-slate-600' : 'bg-black/10'}`}>
                          {n.tag}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {new Date(n.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 ml-1">
                    <button
                      onClick={() => togglePin(n)}
                      className={`p-1.5 rounded-lg ${
                        n.is_pinned
                          ? 'bg-amber-400 text-white'
                          : dark
                          ? 'bg-slate-700 text-slate-300'
                          : 'bg-white text-slate-600'
                      }`}
                    >
                      <Pin size={12} />
                    </button>
                    <button
                      onClick={() => openEditNote(n)}
                      className={`p-1.5 rounded-lg ${dark ? 'bg-slate-700 text-slate-300' : 'bg-white text-slate-600'}`}
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      onClick={() => deleteNote(n.id)}
                      className="p-1.5 rounded-lg bg-rose-100 text-rose-600"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== Reminders ===== */}
      <div className={`rounded-2xl p-4 border ${cardCls}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-sm">
            {t.reminders || 'রিমাইন্ডার'} ({reminders.length})
          </h3>
          <button
            onClick={() => setShowReminder(true)}
            className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold flex items-center gap-1"
          >
            <Plus size={12} /> {t.newReminder || 'রিমাইন্ডার'}
          </button>
        </div>

        {reminders.length === 0 ? (
          <p className={`text-xs text-center py-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
            {t.noReminders || 'কোনো রিমাইন্ডার নেই'}
          </p>
        ) : (
          <div className="space-y-2">
            {reminders.map((r: any) => (
              <div
                key={r.id}
                className={`p-3 rounded-xl flex items-start justify-between gap-2 ${dark ? 'bg-slate-700/50' : 'bg-slate-50'}`}
              >
                <div className="flex items-start gap-2.5">
                  <Bell size={16} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">{r.title}</p>
                    {r.message && (
                      <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{r.message}</p>
                    )}
                    <p className="text-[10px] text-indigo-500 mt-1">
                      {new Date(r.remind_at).toLocaleString()}
                      {r.repeat_rule && r.repeat_rule !== 'once' ? ` · ${r.repeat_rule}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => completeReminder(r.id)}
                    className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    onClick={() => deleteReminder(r.id)}
                    className="p-1.5 rounded-lg bg-rose-100 text-rose-600"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== Add/Edit Note Modal ===== */}
      {showNote && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowNote(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">
                {editingNote ? (t.editNoteTitle || 'নোট এডিট করুন') : (t.newNoteTitle || 'নতুন নোট')}
              </h3>
              <button onClick={() => setShowNote(false)}><X size={20} /></button>
            </div>

            <div className="space-y-3">
              <input
                placeholder={t.noteTitlePlaceholder || 'শিরোনাম (ঐচ্ছিক)'}
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <textarea
                rows={4}
                placeholder={t.writeNote || 'আপনার নোট লিখুন...'}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <div className="flex gap-2">
                <input
                  placeholder={t.tagPlaceholder || 'ট্যাগ (ঐচ্ছিক)'}
                  value={noteTag}
                  onChange={(e) => setNoteTag(e.target.value)}
                  className={`flex-1 px-4 py-3 rounded-xl border text-sm ${inputCls}`}
                />
                <input
                  type="color"
                  value={noteColor}
                  onChange={(e) => setNoteColor(e.target.value)}
                  className="w-14 h-12 rounded-xl border cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setShowNote(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={saveNote}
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

      {/* ===== Add Reminder Modal ===== */}
      {showReminder && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowReminder(false)}
        >
          <div
            className={`rounded-3xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto ${dark ? 'bg-slate-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">{t.newReminder || 'নতুন রিমাইন্ডার'}</h3>
              <button onClick={() => setShowReminder(false)}><X size={20} /></button>
            </div>

            <div className="space-y-3">
              <input
                placeholder={t.reminderTitle || 'শিরোনাম (যেমন: বাসা ভাড়া)'}
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <input
                placeholder={t.reminderMsg || 'বার্তা (ঐচ্ছিক)'}
                value={remMsg}
                onChange={(e) => setRemMsg(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
              />
              <div>
                <label className={`text-xs mb-1 block ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.reminderDate || 'তারিখ ও সময়'}
                </label>
                <input
                  type="datetime-local"
                  value={remDate}
                  onChange={(e) => setRemDate(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className={`text-xs mb-1 block ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.reminderRepeat || 'রিপিট'}
                </label>
                <select
                  value={remRepeat}
                  onChange={(e) => setRemRepeat(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm ${inputCls}`}
                >
                  <option value="once">{t.once || 'একবার'}</option>
                  <option value="daily">{t.daily || 'দৈনিক'}</option>
                  <option value="weekly">{t.weeklyR || 'সাপ্তাহিক'}</option>
                  <option value="monthly">{t.monthlyR || 'মাসিক'}</option>
                </select>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setShowReminder(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.cancel || 'বাতিল'}
                </button>
                <button
                  onClick={saveReminder}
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
