import { useState } from 'react'
import { X } from 'lucide-react'

const CATEGORIES = {
  good: [
    '🕌 Salah',
    '📖 Quran',
    '🌙 Fasting',
    '💝 Sadaqah',
    '🤲 Dhikr',
    '👨‍👩‍👧 Family',
    '📚 Knowledge',
    '🌱 Growth',
    '💼 Halal Work',
    '✨ Other Good',
  ],
  sin: [
    '🗣️ Speech',
    '👁️ Gaze',
    '⏰ Missed Prayer',
    '💰 Financial',
    '👥 Social Harm',
    '😤 Anger',
    '🍽️ Haram',
    '📱 Distraction',
    '💭 Thoughts',
    '⚠️ Other Sin',
  ],
  neutral: [
    '📝 Note',
    '🎯 Goal',
    '💡 Insight',
    '🔄 Habit',
    '📌 Reminder',
    '🌿 Other',
  ],
}

const TYPE_CONFIG = {
  good: {
    label: 'Good Deed',
    emoji: '✓',
    active: 'bg-emerald-600 text-white border-emerald-600',
    inactive: 'bg-white text-emerald-700 border-emerald-200',
    catActive: 'bg-emerald-50 border-emerald-400 text-emerald-800 font-medium',
    button: 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-200',
    ring: 'focus:ring-emerald-500',
  },
  sin: {
    label: 'Sin',
    emoji: '✗',
    active: 'bg-rose-600 text-white border-rose-600',
    inactive: 'bg-white text-rose-700 border-rose-200',
    catActive: 'bg-rose-50 border-rose-400 text-rose-800 font-medium',
    button: 'bg-rose-600 hover:bg-rose-700 disabled:bg-rose-200',
    ring: 'focus:ring-rose-500',
  },
  neutral: {
    label: 'Note',
    emoji: '~',
    active: 'bg-stone-600 text-white border-stone-600',
    inactive: 'bg-white text-stone-600 border-stone-200',
    catActive: 'bg-stone-100 border-stone-400 text-stone-800 font-medium',
    button: 'bg-stone-600 hover:bg-stone-700 disabled:bg-stone-200',
    ring: 'focus:ring-stone-500',
  },
}

const PLACEHOLDERS = {
  good: 'e.g. Prayed Fajr on time, Helped a neighbour…',
  sin: 'e.g. Missed Asr prayer, Spoke harshly…',
  neutral: 'e.g. Set an intention for tomorrow…',
}

export default function DeedForm({ onSave, onClose }) {
  const [type, setType] = useState('good')
  const [category, setCategory] = useState('')
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const cfg = TYPE_CONFIG[type]

  const handleTypeChange = (t) => {
    setType(t)
    setCategory('')
  }

  const handleSubmit = async () => {
    if (!title.trim() || !category) return
    setSaving(true)
    await onSave({ type, category, title: title.trim(), notes: notes.trim() || null })
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={onClose} />
      <div className="relative w-full bg-white rounded-t-3xl animate-slide-up max-h-[92vh] overflow-y-auto scrollbar-hide">
        {/* Drag handle */}
        <div className="sticky top-0 bg-white pt-3 pb-2 px-6 z-10">
          <div className="w-10 h-1 rounded-full bg-stone-200 mx-auto mb-4" />
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-stone-800">Log a Deed</h2>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="px-6 pb-8 space-y-5">
          {/* Type selector */}
          <div className="grid grid-cols-3 gap-2">
            {['good', 'sin', 'neutral'].map((t) => {
              const c = TYPE_CONFIG[t]
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTypeChange(t)}
                  className={`py-3 rounded-2xl border-2 font-medium text-sm transition-all flex flex-col items-center gap-1 ${
                    type === t ? c.active : c.inactive
                  }`}
                >
                  <span className="text-lg leading-none">{c.emoji}</span>
                  {c.label}
                </button>
              )
            })}
          </div>

          {/* Category */}
          <div>
            <label className="text-sm font-medium text-stone-600 mb-2 block">Category</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES[type].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`text-left px-3 py-2.5 rounded-xl text-sm border transition-all ${
                    category === cat
                      ? cfg.catActive
                      : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-sm font-medium text-stone-600 mb-2 block">
              What happened? <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={PLACEHOLDERS[type]}
              maxLength={120}
              className={`w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 ${cfg.ring} focus:border-transparent text-base`}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium text-stone-600 mb-2 block">
              Notes{' '}
              <span className="text-stone-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add context, how you felt, or a reminder for yourself…"
              rows={2}
              maxLength={400}
              className={`w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 ${cfg.ring} focus:border-transparent resize-none text-base`}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!title.trim() || !category || saving}
            className={`w-full py-4 rounded-2xl font-semibold text-white transition-all text-base ${cfg.button} disabled:cursor-not-allowed active:scale-[0.98]`}
          >
            {saving ? 'Saving…' : 'Save Deed'}
          </button>
        </div>
      </div>
    </div>
  )
}
