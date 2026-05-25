import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Server, Terminal, ScrollText,
  Settings, LogOut, Zap,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { motion } from 'framer-motion'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pair',      icon: Server,          label: 'Pair Device' },
  { to: '/logs',      icon: ScrollText,      label: 'Activity Logs' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
]

export function Sidebar() {
  const logout   = useAuthStore((s) => s.logout)
  const user     = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 flex flex-col z-40"
      style={{ background: 'rgba(8,8,15,0.95)', borderRight: '1px solid rgba(0,245,255,0.08)' }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#00f5ff,#0891b2)', boxShadow: '0 0 16px rgba(0,245,255,0.4)' }}>
          <Zap size={18} className="text-gray-900" />
        </div>
        <div>
          <div className="font-bold text-white tracking-wide">GhostSwitch</div>
          <div className="text-xs text-slate-500">Remote Controller</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
               ${isActive
                 ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20'
                 : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`
            }>
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-cyan-400' : ''} />
                {label}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400"
                    style={{ boxShadow: '0 0 6px #00f5ff' }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User / Logout */}
      <div className="px-3 py-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-gray-900"
            style={{ background: 'linear-gradient(135deg,#00f5ff,#8b5cf6)' }}>
            {user?.username?.[0]?.toUpperCase() ?? 'G'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">{user?.username}</div>
            <div className="text-xs text-slate-500 truncate">{user?.role}</div>
          </div>
          <button onClick={handleLogout} id="btn-logout"
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
