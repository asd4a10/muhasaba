import { useState, useEffect } from 'react'
import { format, subDays, eachDayOfInterval } from 'date-fns'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import BottomNav from '../components/BottomNav'

export default function Stats() {
  const { user } = useAuth()
  const [deeds, setDeeds] = useState([])
  const [reflections, setReflections] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const from = format(subDays(new Date(), 30), 'yyyy-MM-dd')

      const [deedsRes, reflRes] = await Promise.all([
        supabase
          .from('deeds')
          .select('type, category, date')
          .eq('user_id', user.id)
          .gte('date', from)
          .order('date'),
        supabase
          .from('reflections')
          .select('iman_level, date')
          .eq('user_id', user.id)
          .gte('date', from)
          .order('date'),
      ])

      if (deedsRes.data) setDeeds(deedsRes.data)
      if (reflRes.data) setReflections(reflRes.data)
      setLoading(false)
    }
    load()
  }, [])

  // Computed values
  const goodDeeds = deeds.filter((d) => d.type === 'good')
  const sins = deeds.filter((d) => d.type === 'sin')
  const total = goodDeeds.length + sins.length
  const ratio = total === 0 ? 0 : Math.round((goodDeeds.length / total) * 100)

  // Streak: consecutive days (ending today or yesterday) with at least one deed
  const activeDays = new Set(deeds.map((d) => d.date))
  let streak = 0
  let cursor = new Date()
  while (true) {
    const dayStr = format(cursor, 'yyyy-MM-dd')
    if (!activeDays.has(dayStr)) {
      // Allow streak if today has no entries yet
      if (streak === 0 && format(cursor, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')) {
        cursor = subDays(cursor, 1)
        continue
      }
      break
    }
    streak++
    cursor = subDays(cursor, 1)
  }

  // Avg iman
  const avgIman =
    reflections.length > 0
      ? (reflections.reduce((s, r) => s + (r.iman_level ?? 3), 0) / reflections.length).toFixed(1)
      : null

  // Last 7 days chart data
  const last7 = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() })
  const chartData = last7.map((day) => {
    const dateStr = format(day, 'yyyy-MM-dd')
    const dayDeeds = deeds.filter((d) => d.date === dateStr)
    return {
      label: format(day, 'EEE'),
      good: dayDeeds.filter((d) => d.type === 'good').length,
      sin: dayDeeds.filter((d) => d.type === 'sin').length,
    }
  })
  const maxBar = Math.max(1, ...chartData.map((d) => d.good + d.sin))

  // Top categories
  const catCounts = deeds.reduce((acc, d) => {
    acc[d.category] = (acc[d.category] || 0) + 1
    return acc
  }, {})
  const topCats = Object.entries(catCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  const topMax = topCats[0]?.[1] ?? 1

  return (
    <div className="min-h-screen bg-stone-50 pb-28">
      <div className="bg-white border-b border-stone-100 px-5 pt-safe pb-4">
        <div className="pt-4">
          <h1 className="text-2xl font-semibold text-stone-800">Overview</h1>
          <p className="text-stone-400 text-sm mt-0.5">Last 30 days</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-7 h-7 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : deeds.length === 0 ? (
        <div className="text-center py-20 px-6">
          <div className="text-6xl mb-5 select-none">📊</div>
          <p className="text-stone-500 text-lg font-medium mb-2">No data yet</p>
          <p className="text-stone-400 text-sm">
            Start logging deeds to see your overview.
          </p>
        </div>
      ) : (
        <div className="px-4 pt-5 space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Good Deeds"
              value={goodDeeds.length}
              valueClass="text-emerald-600"
              bg="bg-emerald-50"
            />
            <StatCard
              label="Sins Logged"
              value={sins.length}
              valueClass="text-rose-500"
              bg="bg-rose-50"
            />
            <StatCard
              label="Day Streak"
              value={`${streak}d`}
              valueClass="text-amber-600"
              bg="bg-amber-50"
            />
            <StatCard
              label="Avg Iman"
              value={avgIman ?? '—'}
              suffix={avgIman ? '/5' : ''}
              valueClass="text-violet-600"
              bg="bg-violet-50"
            />
          </div>

          {/* Good vs Sin ratio */}
          <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-stone-800">Good vs Sin Ratio</h2>
              <span className="text-emerald-600 font-bold text-lg">{ratio}%</span>
            </div>
            <div className="h-3 bg-rose-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                style={{ width: `${ratio}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-stone-400 mt-1.5">
              <span className="text-emerald-500 font-medium">Good ({goodDeeds.length})</span>
              <span className="text-rose-400 font-medium">Sin ({sins.length})</span>
            </div>
          </div>

          {/* 7-day bar chart */}
          <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
            <h2 className="font-semibold text-stone-800 mb-4">Last 7 Days</h2>
            <div className="flex items-end gap-1.5 h-28">
              {chartData.map(({ label, good, sin }) => {
                const goodH = good > 0 ? Math.max(8, (good / maxBar) * 88) : 0
                const sinH = sin > 0 ? Math.max(8, (sin / maxBar) * 88) : 0
                const hasAny = good > 0 || sin > 0
                return (
                  <div
                    key={label}
                    className="flex-1 flex flex-col items-center gap-1.5"
                  >
                    <div className="w-full flex flex-col justify-end gap-0.5" style={{ height: 96 }}>
                      {good > 0 && (
                        <div
                          className="w-full bg-emerald-400 rounded-md"
                          style={{ height: goodH }}
                        />
                      )}
                      {sin > 0 && (
                        <div
                          className="w-full bg-rose-400 rounded-md"
                          style={{ height: sinH }}
                        />
                      )}
                      {!hasAny && (
                        <div className="w-full bg-stone-100 rounded-md" style={{ height: 3 }} />
                      )}
                    </div>
                    <span className="text-xs text-stone-400">{label}</span>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-4 mt-3">
              <LegendDot color="bg-emerald-400" label="Good" />
              <LegendDot color="bg-rose-400" label="Sin" />
            </div>
          </div>

          {/* Top categories */}
          {topCats.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
              <h2 className="font-semibold text-stone-800 mb-4">Top Categories</h2>
              <div className="space-y-3">
                {topCats.map(([cat, count]) => (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-sm text-stone-600 flex-1 min-w-0 truncate">
                      {cat}
                    </span>
                    <div className="w-24 h-2 bg-stone-100 rounded-full overflow-hidden flex-shrink-0">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${(count / topMax) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-stone-400 w-5 text-right flex-shrink-0">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <BottomNav />
    </div>
  )
}

function StatCard({ label, value, valueClass, bg, suffix = '' }) {
  return (
    <div className={`${bg} rounded-2xl p-4`}>
      <p className={`text-3xl font-bold ${valueClass}`}>
        {value}
        {suffix && <span className="text-sm font-medium ml-0.5">{suffix}</span>}
      </p>
      <p className="text-stone-500 text-xs mt-1">{label}</p>
    </div>
  )
}

function LegendDot({ color, label }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-stone-500">
      <span className={`w-2.5 h-2.5 rounded-sm ${color}`} />
      {label}
    </span>
  )
}
