import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Send, Wifi, WifiOff } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { GlassCard } from '../components/GlassCard'
import { StatusBadge } from '../components/StatusBadge'
import { MetricGauge } from '../components/MetricGauge'
import { useDeviceStore } from '../store/deviceStore'
import { getHistoricalStats, getLatestStats, sendCommand, getCommandHistory } from '../api'
import { toast } from '../components/Toast'

const COMMANDS = [
  { type:'LOCK',         label:'🔒 Lock Screen',   desc:'Lock the workstation' },
  { type:'SLEEP',        label:'😴 Sleep',          desc:'Put PC to sleep' },
  { type:'RESTART',      label:'🔄 Restart',        desc:'Restart in 10s' },
  { type:'SHUTDOWN',     label:'⚡ Shutdown',        desc:'Shutdown in 10s' },
  { type:'CANCEL_SHUTDOWN', label:'❌ Cancel',       desc:'Cancel pending shutdown' },
  { type:'VOLUME_UP',    label:'🔊 Volume +',        desc:'Increase volume' },
  { type:'VOLUME_DOWN',  label:'🔉 Volume -',        desc:'Decrease volume' },
  { type:'VOLUME_MUTE',  label:'🔇 Mute',            desc:'Toggle mute' },
]

export default function DeviceDetail() {
  const { id }     = useParams<{ id: string }>()
  const deviceId   = Number(id)
  const navigate   = useNavigate()
  const { devices, liveStats } = useDeviceStore()
  const device     = devices.find((d) => d.id === deviceId)
  const stats      = liveStats[deviceId]

  const [history,  setHistory]  = useState<any[]>([])
  const [cmdLog,   setCmdLog]   = useState<any[]>([])
  const [customCmd, setCustomCmd] = useState('')
  const [sending,  setSending]  = useState<string | null>(null)

  useEffect(() => {
    getHistoricalStats(deviceId, 2).then((r) => setHistory(r.data.data ?? [])).catch(() => {})
    getCommandHistory(deviceId).then((r) => setCmdLog(r.data.data?.content ?? [])).catch(() => {})
  }, [deviceId])

  async function execCommand(type: string, payload?: string) {
    setSending(type)
    try {
      await sendCommand(deviceId, type, payload)
      toast.success(`${type} sent!`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Command failed')
    } finally {
      setSending(null) }
  }

  if (!device) return (
    <div className="text-center py-20 text-slate-500">
      Device not found. <button onClick={() => navigate('/dashboard')} className="text-cyan-400">Go back</button>
    </div>
  )

  const isOnline = device.status === 'ONLINE'

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <button id="btn-back" onClick={() => navigate('/dashboard')}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors self-start">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-white">{device.deviceName}</h1>
            <StatusBadge status={device.status} />
          </div>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">{device.osType} · {device.ipAddress ?? 'No IP'}</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {isOnline ? <Wifi size={16} className="text-emerald-400" /> : <WifiOff size={16} className="text-slate-500" />}
          <span className={isOnline ? 'text-emerald-400' : 'text-slate-500'}>{isOnline ? 'Connected' : 'Offline'}</span>
        </div>
      </div>

      {/* Live Stats */}
      {stats && (
        <GlassCard>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">Live Stats</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
            <MetricGauge value={stats.cpuUsage ?? 0}      label="CPU"      color="#00f5ff" size={100} />
            <MetricGauge value={stats.ramUsage ?? 0}      label="RAM"      color="#8b5cf6" size={100} />
            <MetricGauge value={stats.batteryPercent ?? 0} label="Battery" color="#34d399" size={100} />
            <MetricGauge value={stats.diskUsage ?? 0}     label="Disk"     color="#f59e0b" size={100} />
          </div>
          {stats.ramTotal && (
            <p className="text-xs text-slate-500 text-center mt-3">
              RAM: {((stats.ramUsage! / 100) * stats.ramTotal).toFixed(1)} GB / {stats.ramTotal.toFixed(1)} GB
              &nbsp;·&nbsp; Battery {stats.batteryCharging ? '⚡ charging' : 'on battery'}
              &nbsp;·&nbsp; Network {stats.networkUp ? '✅ up' : '❌ down'}
            </p>
          )}
        </GlassCard>
      )}

      {/* CPU History Chart */}
      {history.length > 0 && (
        <GlassCard>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">CPU History (2h)</h2>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={history} margin={{ top:4, right:8, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="cpu-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00f5ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="recordedAt" tick={{ fill:'#475569', fontSize:10 }}
                tickFormatter={(v) => new Date(v).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })} />
              <YAxis tick={{ fill:'#475569', fontSize:10 }} domain={[0,100]} />
              <Tooltip contentStyle={{ background:'#0d0d1a', border:'1px solid rgba(0,245,255,0.15)', borderRadius:8 }}
                labelStyle={{ color:'#94a3b8' }} itemStyle={{ color:'#00f5ff' }} />
              <Area type="monotone" dataKey="cpuUsage" stroke="#00f5ff" strokeWidth={2}
                fill="url(#cpu-grad)" name="CPU %" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
      )}

      {/* Commands */}
      <GlassCard>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Remote Commands</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 mb-5">
          {COMMANDS.map(({ type, label, desc }) => (
            <motion.button key={type} id={`btn-cmd-${type.toLowerCase()}`}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => execCommand(type)} disabled={!isOnline || sending === type}
              className="p-3 rounded-xl text-left transition-all disabled:opacity-30"
              style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-sm font-medium text-white mb-0.5">
                {sending === type ? '⏳ Sending…' : label}
              </div>
              <div className="text-xs text-slate-500">{desc}</div>
            </motion.button>
          ))}
        </div>

        {/* Custom command */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input id="input-custom-cmd" value={customCmd} onChange={(e) => setCustomCmd(e.target.value)}
            className="gs-input flex-1" placeholder="Custom command (e.g. ipconfig)" disabled={!isOnline} />
          <button id="btn-send-custom" onClick={() => execCommand('RUN_COMMAND', customCmd)}
            disabled={!isOnline || !customCmd.trim()} className="btn-primary px-4">
            <Send size={16} />
          </button>
        </div>
      </GlassCard>

      {/* Command Log */}
      {cmdLog.length > 0 && (
        <GlassCard>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Recent Commands</h2>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {cmdLog.map((c: any) => (
              <div key={c.id} className="flex items-center justify-between py-2 px-3 rounded-lg"
                style={{ background:'rgba(255,255,255,0.02)' }}>
                <div>
                  <span className="text-sm font-medium text-white">{c.commandType}</span>
                  {c.payload && <span className="text-xs text-slate-500 ml-2">· {c.payload}</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    c.status === 'EXECUTED' ? 'text-emerald-400 bg-emerald-400/10' :
                    c.status === 'FAILED'   ? 'text-red-400 bg-red-400/10'   :
                    'text-slate-400 bg-slate-400/10'}`}>{c.status}</span>
                  <span className="text-xs text-slate-600">
                    {c.createdAt ? new Date(c.createdAt).toLocaleTimeString() : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
