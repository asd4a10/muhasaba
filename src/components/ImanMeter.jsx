import { Heart } from 'lucide-react'

const labels = ['', 'Very Low', 'Low', 'Moderate', 'Good', 'Strong']

export default function ImanMeter({ level, onChange, readonly = false }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => !readonly && onChange?.(i)}
            disabled={readonly}
            className={`transition-transform ${!readonly ? 'active:scale-90' : ''}`}
          >
            <Heart
              size={30}
              strokeWidth={1.5}
              className={`transition-all duration-150 ${
                i <= level
                  ? 'fill-emerald-400 text-emerald-400'
                  : 'fill-transparent text-emerald-200'
              }`}
            />
          </button>
        ))}
        {!readonly && level > 0 && (
          <span className="text-emerald-300 text-xs ml-1">{labels[level]}</span>
        )}
      </div>
    </div>
  )
}
