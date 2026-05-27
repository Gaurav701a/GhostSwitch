import { useAuthStore } from '../store/authStore'
import { GlassCard } from '../components/GlassCard'
import { User, Shield, Clock, Server } from 'lucide-react'

export default function Settings() {
  const user = useAuthStore((s) => s.user)

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Account and connection settings</p>
      </div>

      {/* Profile */}
      <GlassCard>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-gray-900"
            style={{ background: 'linear-gradient(135deg,#00f5ff,#8b5cf6)' }}>
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">{user?.username}</h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="inline-block mt-1 text-xs px-2.5 py-0.5 rounded-full font-medium"
              style={{ background:'rgba(0,245,255,0.1)', border:'1px solid rgba(0,245,255,0.2)', color:'#00f5ff' }}>
              {user?.role}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon:<User size={15}/>,   label:'User ID', value:`#${user?.id}` },
            { icon:<Shield size={15}/>, label:'Role',    value:user?.role ?? '-' },
          ].map(({ icon, label, value }) => (
            <div key={label} className="rounded-xl p-3" style={{ background:'rgba(255,255,255,0.03)' }}>
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">{icon}{label}</div>
              <div className="text-sm font-medium text-white">{value}</div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Connection */}
      <GlassCard>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Server size={14} /> Connection
        </h2>
        <div className="space-y-3">
          {[
            { label:'Backend URL',  value:'http://localhost:8080' },
            { label:'WebSocket',    value:'ws://localhost:8080/ws' },
            { label:'Heartbeat',    value:'Every 5 seconds' },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 px-3 rounded-xl gap-1"
              style={{ background:'rgba(255,255,255,0.02)' }}>
              <span className="text-sm text-slate-400">{label}</span>
              <span className="text-sm font-mono text-cyan-400">{value}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Token */}
      <GlassCard>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Clock size={14} /> Session
        </h2>
        <div className="py-2 px-3 rounded-xl" style={{ background:'rgba(255,255,255,0.02)' }}>
          <div className="text-xs text-slate-500 mb-1">Access Token (first 40 chars)</div>
          <div className="text-xs font-mono text-violet-400 truncate">
            {useAuthStore.getState().accessToken?.slice(0, 40)}…
          </div>
        </div>
        <p className="text-xs text-slate-600 mt-3">Token expires in 1 hour and refreshes automatically.</p>
      </GlassCard>
    </div>
  )
}
