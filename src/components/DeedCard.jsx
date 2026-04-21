import { Trash2 } from 'lucide-react'
import { format } from 'date-fns'

const typeConfig = {
  good: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700',
    label: 'Good Deed',
  },
  sin: {
    bg: 'bg-rose-50',
    border: 'border-rose-100',
    dot: 'bg-rose-500',
    badge: 'bg-rose-100 text-rose-700',
    label: 'Sin',
  },
  neutral: {
    bg: 'bg-stone-50',
    border: 'border-stone-150',
    dot: 'bg-stone-400',
    badge: 'bg-stone-100 text-stone-600',
    label: 'Note',
  },
}

export default function DeedCard({ deed, onDelete }) {
  const cfg = typeConfig[deed.type] ?? typeConfig.neutral
  const time = format(new Date(deed.created_at), 'h:mm a')

  return (
    <div className={`rounded-2xl border p-4 ${cfg.bg} ${cfg.border}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`mt-[7px] w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-stone-800 leading-snug">{deed.title}</p>
            {deed.notes && (
              <p className="text-sm text-stone-500 mt-1 leading-relaxed">{deed.notes}</p>
            )}
            <div className="flex items-center flex-wrap gap-1.5 mt-2">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.badge}`}>
                {cfg.label}
              </span>
              <span className="text-xs text-stone-400">{deed.category}</span>
              <span className="text-stone-300 text-xs">·</span>
              <span className="text-xs text-stone-400">{time}</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onDelete(deed.id)}
          className="flex-shrink-0 p-1.5 text-stone-300 hover:text-rose-400 transition-colors rounded-lg hover:bg-rose-50 active:scale-95"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}
