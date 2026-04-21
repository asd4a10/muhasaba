import { useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import { Plus, LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import BottomNav from '../components/BottomNav'
import DeedCard from '../components/DeedCard'
import DeedForm from '../components/DeedForm'
import ImanMeter from '../components/ImanMeter'
import toast from 'react-hot-toast'

function toHijriDate(date) {
  try {
    return date.toLocaleDateString('en-US-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

export default function Today() {
  const { user } = useAuth()
  const [deeds, setDeeds] = useState([])
  const [imanLevel, setImanLevel] = useState(3)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')

  const loadToday = useCallback(async () => {
    setLoading(true)
    const [deedsRes, reflRes] = await Promise.all([
      supabase
        .from('deeds')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', todayStr)
        .order('created_at', { ascending: false }),
      supabase
        .from('reflections')
        .select('iman_level')
        .eq('user_id', user.id)
        .eq('date', todayStr)
        .maybeSingle(),
    ])
    if (deedsRes.data) setDeeds(deedsRes.data)
    if (reflRes.data?.iman_level) setImanLevel(reflRes.data.iman_level)
    setLoading(false)
  }, [user.id, todayStr])

  useEffect(() => {
    loadToday()
  }, [loadToday])

  const handleImanChange = async (level) => {
    setImanLevel(level)
    await supabase.from('reflections').upsert(
      { user_id: user.id, date: todayStr, iman_level: level },
      { onConflict: 'user_id,date' }
    )
  }

  const handleSaveDeed = async (deedData) => {
    const { data, error } = await supabase
      .from('deeds')
      .insert({ user_id: user.id, date: todayStr, ...deedData })
      .select()
      .single()

    if (error) {
      toast.error('Failed to save. Please try again.')
      return
    }

    setDeeds((prev) => [data, ...prev])
    setShowForm(false)

    if (deedData.type === 'good') {
      toast.success('Deed recorded. May Allah accept it 🤲')
    } else if (deedData.type === 'sin') {
      toast('Logged. Seek His forgiveness — Astaghfirullah 💚', { icon: '🌿' })
    } else {
      toast.success('Note saved.')
    }
  }

  const handleDelete = async (id) => {
    const { error } = await supabase.from('deeds').delete().eq('id', id)
    if (!error) {
      setDeeds((prev) => prev.filter((d) => d.id !== id))
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  const goodCount = deeds.filter((d) => d.type === 'good').length
  const sinCount = deeds.filter((d) => d.type === 'sin').length
  const hijriDate = toHijriDate(today)

  return (
    <div className="min-h-screen bg-stone-50 pb-28">
      {/* Header */}
      <div className="bg-emerald-900 pt-safe">
        <div className="px-5 py-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-arabic text-emerald-300 text-2xl leading-tight">
                السلام عليكم
              </p>
              <p className="text-white text-2xl font-semibold mt-1">
                {format(today, 'EEEE')}
              </p>
              <p className="text-emerald-300 text-sm mt-0.5">
                {format(today, 'MMMM d, yyyy')}
              </p>
              {hijriDate && (
                <p className="text-emerald-500 text-xs mt-0.5">{hijriDate}</p>
              )}
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 text-emerald-400 hover:text-white transition-colors mt-1 rounded-xl hover:bg-emerald-800"
            >
              <LogOut size={19} />
            </button>
          </div>

          {/* Iman meter */}
          <div className="mt-5 bg-emerald-800/60 rounded-2xl px-4 py-3.5">
            <p className="text-emerald-400 text-xs font-medium mb-2.5 uppercase tracking-wider">
              Today's Iman Level
            </p>
            <ImanMeter level={imanLevel} onChange={handleImanChange} />
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-3 border-t border-emerald-800">
          <StatCell label="Good Deeds" value={goodCount} valueClass="text-emerald-400" />
          <StatCell
            label="Sins"
            value={sinCount}
            valueClass="text-rose-400"
            border
          />
          <StatCell label="Total" value={deeds.length} valueClass="text-stone-300" border />
        </div>
      </div>

      {/* Deed list */}
      <div className="px-4 pt-5">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : deeds.length === 0 ? (
          <EmptyState onAdd={() => setShowForm(true)} />
        ) : (
          <div className="space-y-3">
            {deeds.map((deed) => (
              <DeedCard key={deed.id} deed={deed} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-24 right-5 w-14 h-14 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full shadow-xl flex items-center justify-center transition-all active:scale-95 z-30"
        aria-label="Log a deed"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {showForm && (
        <DeedForm onSave={handleSaveDeed} onClose={() => setShowForm(false)} />
      )}

      <BottomNav />
    </div>
  )
}

function StatCell({ label, value, valueClass, border = false }) {
  return (
    <div
      className={`bg-emerald-900 py-3 flex flex-col items-center ${
        border ? 'border-l border-emerald-800' : ''
      }`}
    >
      <span className={`text-2xl font-bold ${valueClass}`}>{value}</span>
      <span className="text-emerald-600 text-xs mt-0.5">{label}</span>
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div className="text-center py-16 px-6">
      <div className="text-6xl mb-5 select-none">📿</div>
      <h3 className="text-stone-700 font-semibold text-lg mb-2">
        Begin your account
      </h3>
      <p className="text-stone-400 text-sm leading-relaxed mb-7 max-w-xs mx-auto">
        Record your deeds as the day unfolds. Good deeds and sins alike —
        honest accounting is the foundation of growth.
      </p>
      <button
        onClick={onAdd}
        className="bg-emerald-700 text-white px-7 py-3.5 rounded-2xl font-medium text-sm active:scale-95 transition-transform"
      >
        Log your first deed
      </button>
    </div>
  )
}
