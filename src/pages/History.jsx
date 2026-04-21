import { useState, useEffect } from 'react'
import { format, parseISO, subDays } from 'date-fns'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import BottomNav from '../components/BottomNav'
import DeedCard from '../components/DeedCard'
import toast from 'react-hot-toast'

export default function History() {
  const { user } = useAuth()
  const [deedsByDay, setDeedsByDay] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    setLoading(true)
    const from = format(subDays(new Date(), 30), 'yyyy-MM-dd')

    const { data } = await supabase
      .from('deeds')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', from)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })

    if (data) {
      const grouped = data.reduce((acc, deed) => {
        if (!acc[deed.date]) acc[deed.date] = []
        acc[deed.date].push(deed)
        return acc
      }, {})
      setDeedsByDay(grouped)
    }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    const { error } = await supabase.from('deeds').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete')
      return
    }
    setDeedsByDay((prev) => {
      const updated = { ...prev }
      for (const date in updated) {
        updated[date] = updated[date].filter((d) => d.id !== id)
        if (updated[date].length === 0) delete updated[date]
      }
      return updated
    })
  }

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const dates = Object.keys(deedsByDay).sort((a, b) => b.localeCompare(a))

  return (
    <div className="min-h-screen bg-stone-50 pb-28">
      <div className="bg-white border-b border-stone-100 px-5 pt-safe pb-4 sticky top-0 z-10">
        <div className="pt-4">
          <h1 className="text-2xl font-semibold text-stone-800">History</h1>
          <p className="text-stone-400 text-sm mt-0.5">Last 30 days of deeds</p>
        </div>
      </div>

      <div className="px-4 pt-5">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : dates.length === 0 ? (
          <div className="text-center py-20 px-6">
            <div className="text-6xl mb-5 select-none">📜</div>
            <p className="text-stone-500 text-lg font-medium mb-2">No history yet</p>
            <p className="text-stone-400 text-sm">
              Start logging your deeds on the Today tab.
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {dates.map((date) => {
              const dayDeeds = deedsByDay[date]
              const goodCount = dayDeeds.filter((d) => d.type === 'good').length
              const sinCount = dayDeeds.filter((d) => d.type === 'sin').length
              const isToday = date === todayStr
              const dateObj = parseISO(date)

              return (
                <div key={date}>
                  {/* Day header */}
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-stone-700 text-sm">
                        {isToday ? 'Today' : format(dateObj, 'EEEE, MMMM d')}
                      </p>
                      {!isToday && (
                        <p className="text-stone-400 text-xs">{format(dateObj, 'yyyy')}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {goodCount > 0 && (
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          +{goodCount}
                        </span>
                      )}
                      {sinCount > 0 && (
                        <span className="text-xs font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">
                          -{sinCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {dayDeeds.map((deed) => (
                      <DeedCard key={deed.id} deed={deed} onDelete={handleDelete} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
