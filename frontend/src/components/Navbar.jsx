import { Bell, LogOut, Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const displayName = user?.name || user?.fullName || user?.email || 'User'
  const role = user?.role || 'Member'
  const initials = displayName.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'U'

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden" aria-label="Toggle navigation"><Menu size={20} /></button>
        <div><p className="text-sm font-bold text-slate-800">College event management</p><p className="text-xs text-slate-400">Plan better. Work together.</p></div>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100" aria-label="Notifications"><Bell size={18} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" /></button>
        <div className="hidden h-8 w-px bg-slate-200 sm:block" />
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">{initials}</div>
          <div className="hidden min-w-0 sm:block"><p className="max-w-36 truncate text-xs font-bold text-slate-800">{displayName}</p><p className="text-[11px] capitalize text-slate-400">{String(role).replace(/([A-Z])/g, ' $1')}</p></div>
        </div>
        <button onClick={logout} className="ml-1 rounded-xl p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
      </div>
    </header>
  )
}
