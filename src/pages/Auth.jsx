import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function Auth() {
  const { user, loading } = useAuth()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return null
  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) toast.error(error.message)
      else {
        toast.success('Check your email to confirm your account.')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) toast.error(error.message)
    }

    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-emerald-950 flex flex-col">
      {/* Brand area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-safe">
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-emerald-800 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl border border-emerald-700">
            <span className="text-5xl select-none">🌙</span>
          </div>
          <h1 className="font-arabic text-5xl text-white mb-1 leading-tight">محاسبة</h1>
          <p className="text-emerald-300 text-xl font-light tracking-wide">Muhasaba</p>
          <p className="text-emerald-500 text-sm mt-2">Daily self-reckoning for the believer</p>
        </div>

        <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl px-5 py-4 max-w-xs w-full text-center">
          <p className="text-emerald-200 text-sm leading-relaxed">
            <span className="italic">
              "Call yourselves to account before you are called to account."
            </span>
          </p>
          <p className="text-emerald-500 text-xs mt-2">— Umar ibn al-Khattab رضي الله عنه</p>
        </div>
      </div>

      {/* Auth form */}
      <div className="bg-white rounded-t-[2rem] px-6 pt-8 pb-safe">
        <h2 className="text-2xl font-semibold text-stone-800 mb-6">
          {mode === 'login' ? 'Welcome back' : 'Begin your journey'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-stone-600 block mb-1.5">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full px-4 py-3.5 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-base"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-stone-600 block mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full px-4 py-3.5 rounded-xl border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-base"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-700 text-white py-4 rounded-2xl font-semibold text-base transition-all hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-60 mt-2"
          >
            {submitting
              ? 'Please wait…'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 pb-6 text-center">
          <button
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-emerald-700 font-medium text-sm"
          >
            {mode === 'login'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}
