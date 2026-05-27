import { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Server, ScrollText,
  Settings, LogOut, Zap, Menu, X,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { motion, AnimatePresence } from 'framer-motion'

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
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  // Close drawer on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#00f5ff,#0891b2)', boxShadow: '0 0 16px rgba(0,245,255,0.4)' }}>
            <Zap size={18} className="text-gray-900" />
          </div>
          <div>
            <div className="font-bold text-white tracking-wide">GhostSwitch</div>
            <div className="text-xs text-slate-500">Remote Controller</div>
          </div>
        </div>
        {/* Close button for mobile */}
        <button onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
               ${isActive
                 ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20'
                 : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'}`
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
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-gray-900 flex-shrink-0"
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
    </>
  )

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3"
        style={{ background: 'rgba(8,8,15,0.95)', borderBottom: '1px solid rgba(0,245,255,0.08)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#00f5ff,#0891b2)', boxShadow: '0 0 12px rgba(0,245,255,0.3)' }}>
            <Zap size={15} className="text-gray-900" />
          </div>
          <span className="font-bold text-white text-sm">GhostSwitch</span>
        </div>
        <button id="btn-menu" onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
          <Menu size={22} />
        </button>
      </div>

      {/* Desktop sidebar — always visible on lg+ */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 flex-col z-40"
        style={{ background: 'rgba(8,8,15,0.95)', borderRight: '1px solid rgba(0,245,255,0.08)' }}>
        {sidebarContent}
      </aside>

      {/* Mobile drawer — slide-in overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed left-0 top-0 h-full w-72 flex flex-col z-50"
              style={{ background: 'rgba(8,8,15,0.98)', borderRight: '1px solid rgba(0,245,255,0.12)' }}>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
