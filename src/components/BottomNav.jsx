import { NavLink } from 'react-router-dom'
import { Sun, BookOpen, Heart, BarChart2 } from 'lucide-react'

const navItems = [
  { to: '/', icon: Sun, label: 'Today' },
  { to: '/history', icon: BookOpen, label: 'History' },
  { to: '/reflect', icon: Heart, label: 'Reflect' },
  { to: '/stats', icon: BarChart2, label: 'Stats' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 z-40 shadow-[0_-1px_0_rgba(0,0,0,0.05)]">
      <div className="flex pb-safe">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center pt-2.5 pb-1 gap-0.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'text-emerald-700'
                  : 'text-stone-400 hover:text-stone-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                <span className={isActive ? 'font-semibold' : ''}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
