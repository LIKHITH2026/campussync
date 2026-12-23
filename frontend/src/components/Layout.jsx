import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#f6f8fc] md:flex">
      <div className={`${menuOpen ? 'block' : 'hidden'} fixed inset-x-0 top-0 z-30 max-h-screen overflow-y-auto shadow-xl md:static md:block md:shadow-none`}>
        <div className="flex justify-end bg-white px-4 pt-3 md:hidden"><button className="rounded-lg px-3 py-1 text-sm text-slate-500" onClick={() => setMenuOpen(false)}>Close</button></div>
        <Sidebar user={user} />
      </div>
      <div className="min-w-0 flex-1">
        <Navbar onMenuClick={() => setMenuOpen((value) => !value)} />
        <main className="mx-auto max-w-[1500px] p-4 md:p-8"><div className="page-enter"><Outlet /></div></main>
      </div>
    </div>
  )
}
