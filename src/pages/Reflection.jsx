import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import BottomNav from '../components/BottomNav'
import ImanMeter from '../components/ImanMeter'
import toast from 'react-hot-toast'

export default function Reflection() {
  const { user } = useAuth()
  const [imanLevel, setImanLevel] = useState(3)
  const [summary, setSummary] = useState('')
  const [gratitude, setGratitude] = useState('')
  const [intention, setIntention] = useState('')
  const [saving, setSaving] = useState(false)
  const [hasSaved, setHasSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  const todayStr = format(new Date(), 'yyyy-MM-dd')

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('reflections')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', todayStr)
        .maybeSingle()

      if (data) {
        setImanLevel(data.iman_level ?? 3)
        setSummary(data.summary ?? '')
        setGratitude(data.gratitude ?? '')
        setIntention(data.intention ?? '')
        setHasSaved(true)
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    const { error } = await supabase.from('reflections').upsert(
      {
        user_id: user.id,
        date: todayStr,
        iman_level: imanLevel,
        summary: summary.trim() || null,
        gratitude: gratitude.trim() || null,
        intention: intention.trim() || null,
      },
      { onConflict: 'user_id,date' }
    )

    setSaving(false)

    if (error) {
      toast.error('Failed to save. Please try again.')
    } else {
      setHasSaved(true)
      toast.success('Reflection saved. May Allah bless your day 🤲')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-7 h-7 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-28">
      <div className="bg-white border-b border-stone-100 px-5 pt-safe pb-4">
        <div className="pt-4">
          <h1 className="text-2xl font-semibold text-stone-800">Daily Reflection</h1>
          <p className="text-stone-400 text-sm mt-0.5">
            {format(new Date(), 'EEEE, MMMM d')}
          </p>
        </div>
      </div>

      <div className="px-4 pt-5 space-y-4">
        {/* Iman level */}
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <h2 className="font-semibold text-stone-800 mb-0.5">Iman Level</h2>
          <p className="text-stone-400 text-xs mb-4">
            How strong was your faith and connection to Allah today?
          </p>
          <ImanMeter level={imanLevel} onChange={setImanLevel} />
        </div>

        {/* Day summary */}
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <label className="font-semibold text-stone-800 block mb-0.5">
            Today's Summary
          </label>
          <p className="text-stone-400 text-xs mb-3">
            How was your day — your ibadah, conduct, and heart?
          </p>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Reflect honestly on your day…"
            rows={3}
            maxLength={600}
            className="w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-sm"
          />
        </div>

        {/* Gratitude */}
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <label className="font-semibold text-stone-800 block mb-0.5">
            <span className="font-arabic text-lg">الحمد لله</span> — Gratitude
          </label>
          <p className="text-stone-400 text-xs mb-3">
            What are you grateful to Allah for today?
          </p>
          <textarea
            value={gratitude}
            onChange={(e) => setGratitude(e.target.value)}
            placeholder="I am grateful for…"
            rows={3}
            maxLength={600}
            className="w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-sm"
          />
        </div>

        {/* Intention for tomorrow */}
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <label className="font-semibold text-stone-800 block mb-0.5">
            Tomorrow's Intention
          </label>
          <p className="text-stone-400 text-xs mb-3">
            What will you improve, guard, or commit to tomorrow?
          </p>
          <textarea
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            placeholder="Tomorrow I intend to…"
            rows={3}
            maxLength={600}
            className="w-full px-4 py-3 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-sm"
          />
        </div>

        {/* Istighfar reminder */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center">
          <p className="font-arabic text-2xl text-emerald-800 mb-1">أَسْتَغْفِرُ اللهَ</p>
          <p className="text-emerald-700 text-xs">
            Astaghfirullah — Seek Allah's forgiveness before sleeping
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white py-4 rounded-2xl font-semibold transition-all active:scale-[0.98]"
        >
          {saving ? 'Saving…' : hasSaved ? 'Update Reflection' : 'Save Reflection'}
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
