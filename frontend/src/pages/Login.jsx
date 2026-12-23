import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck2, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading CampusSync…</div>
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in. Check your details and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-[#171c4b] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-28 -top-24 h-96 w-96 rounded-full border-[48px] border-white/5" /><div className="absolute -bottom-40 -left-24 h-[430px] w-[430px] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15"><GraduationCap size={24} /></div><span className="text-xl font-extrabold tracking-tight">CampusSync</span></div>
        <div className="relative max-w-xl"><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100"><Sparkles size={14} /> Your campus, in sync</div><h1 className="text-5xl font-extrabold leading-[1.13] tracking-tight xl:text-6xl">Great events<br />start with <span className="text-indigo-300">great teamwork.</span></h1><p className="mt-6 max-w-md text-base leading-7 text-indigo-100/75">A shared workspace for planning events, managing venues and bringing your college community together.</p>
          <div className="mt-10 grid max-w-md grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-white/10 p-4"><CalendarCheck2 size={20} className="text-indigo-200" /><p className="mt-3 text-sm font-bold">Event planning</p><p className="mt-1 text-xs text-indigo-100/65">From idea to execution</p></div><div className="rounded-2xl border border-white/10 bg-white/10 p-4"><ShieldCheck size={20} className="text-indigo-200" /><p className="mt-3 text-sm font-bold">Clear approvals</p><p className="mt-1 text-xs text-indigo-100/65">Keep every step visible</p></div></div>
        </div>
        <p className="relative text-xs text-indigo-100/50">CampusSync · College event management workspace</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-10"><div className="w-full max-w-md">
        <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-white"><GraduationCap size={22} /></div><span className="text-xl font-extrabold text-slate-900">CampusSync</span></div>
        <div className="mb-8"><p className="text-sm font-bold text-indigo-600">WELCOME BACK</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Sign in to your account</h2><p className="mt-2 text-sm leading-6 text-slate-500">Use the account provided by your CampusSync administrator.</p></div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div><label htmlFor="email" className="mb-2 block text-xs font-bold text-slate-700">Email address</label><div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10"><Mail size={17} className="shrink-0 text-slate-400" /><input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-slate-400" /></div></div>
          <div><label htmlFor="password" className="mb-2 block text-xs font-bold text-slate-700">Password</label><div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10"><LockKeyhole size={17} className="shrink-0 text-slate-400" /><input id="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-slate-400" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="text-slate-400 hover:text-slate-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
          {error && <div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
          <button disabled={submitting} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? 'Signing in…' : 'Sign in'} {!submitting && <ArrowRight size={17} />}</button>
        </form>
        <div className="mt-8 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500"><p className="font-bold text-slate-700">Need access?</p>Contact your college CampusSync administrator to get an account. Self-registration is not enabled.</div>
        <p className="mt-8 text-center text-[11px] text-slate-400">© {new Date().getFullYear()} CampusSync. College event workspace.</p>
      </div></section>
    </div>
  )
}
