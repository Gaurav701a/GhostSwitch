import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cpu, MemoryStick, Battery, Wifi, HardDrive, Monitor, Trash2, Plus } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { StatusBadge } from '../components/StatusBadge'
import { MetricGauge } from '../components/MetricGauge'
import { useDeviceStore } from '../store/deviceStore'
import type { Device } from '../store/deviceStore'
import { useWebSocket } from '../hooks/useWebSocket'
import { getDevices, deleteDevice, sendCommand } from '../api'
import { toast } from '../components/Toast'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const { devices, setDevices, liveStats } = useDeviceStore()
  const navigate = useNavigate()
  useWebSocket(devices.map((d) => d.id))

  useEffect(() => {
    getDevices()
      .then((res) => setDevices(res.data.data ?? []))
      .catch(() => toast.error('Failed to load devices'))
      .finally(() => setLoading(false))
  }, [])

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Unpair "${name}"?`)) return
    try {
      await deleteDevice(id)
      setDevices(devices.filter((d) => d.id !== id))
      toast.success(`${name} unpaired`)
    } catch { toast.error('Could not unpair device') }
  }

  async function quickCommand(deviceId: number, type: string) {
    try {
      await sendCommand(deviceId, type)
      toast.success(`${type} command sent!`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Command failed')
    }
  }

  const onlineCount = devices.filter((d) => d.status === 'ONLINE').length

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {onlineCount} of {devices.length} device{devices.length !== 1 ? 's' : ''} online
          </p>
        </div>
        <Link to="/pair">
          <button id="btn-add-device" className="btn-primary !w-auto text-sm">
            <Plus size={16} /> <span className="hidden sm:inline">Add Device</span><span className="sm:hidden">Add</span>
          </button>
        </Link>
      </div>

      {/* Devices grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2].map((i) => (
            <div key={i} className="glass p-6 animate-pulse h-64 rounded-2xl" />
          ))}
        </div>
      ) : devices.length === 0 ? (
        <GlassCard className="text-center py-16">
          <Monitor size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-300 font-medium">No devices paired yet</p>
          <p className="text-slate-500 text-sm mt-1 mb-6">Pair your first laptop to get started</p>
          <Link to="/pair"><button className="btn-primary">Pair a Device</button></Link>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {devices.map((d) => (
            <DeviceCard key={d.id} device={d}
              stats={liveStats[d.id]}
              onDelete={() => handleDelete(d.id, d.deviceName)}
              onCommand={(type) => quickCommand(d.id, type)}
              onClick={() => navigate(`/devices/${d.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Device Card ──────────────────────────────────────────────────────────────
function DeviceCard({ device, stats, onDelete, onCommand, onClick }: {
  device: Device
  stats?: any
  onDelete: () => void
  onCommand: (t: string) => void
  onClick: () => void
}) {
  const isOnline = device.status === 'ONLINE'

  return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
      className="glass glass-hover p-4 sm:p-6 cursor-pointer" onClick={onClick}>
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: isOnline ? 'rgba(52,211,153,0.12)' : 'rgba(100,116,139,0.12)',
              border: `1px solid ${isOnline ? 'rgba(52,211,153,0.25)' : 'rgba(100,116,139,0.2)'}` }}>
            <Monitor size={18} className={isOnline ? 'text-emerald-400' : 'text-slate-500'} />
          </div>
          <div>
            <h3 className="font-semibold text-white text-sm">{device.deviceName}</h3>
            <p className="text-xs text-slate-500">{device.osType} · {device.ipAddress ?? 'No IP'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={device.status} />
          <button id={`btn-delete-${device.id}`} onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-400/10 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Metrics */}
      {isOnline && stats ? (
        <div className="grid grid-cols-4 gap-2 sm:flex sm:justify-around mb-5">
          <MetricGauge value={stats.cpuUsage ?? 0}     label="CPU"     color="#00f5ff" size={70} />
          <MetricGauge value={stats.ramUsage ?? 0}     label="RAM"     color="#8b5cf6" size={70} />
          <MetricGauge value={stats.batteryPercent ?? 0} label="Batt"  color="#34d399" size={70} />
          <MetricGauge value={stats.diskUsage ?? 0}    label="Disk"    color="#f59e0b" size={70} />
        </div>
      ) : (
        <div className="flex items-center justify-center h-20 mb-5 text-slate-600 text-sm">
          {isOnline ? 'Waiting for stats…' : 'Device is offline'}
        </div>
      )}

      {/* Quick Commands */}
      <div className="flex gap-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
        {[
          { id:'LOCK',     label:'Lock'    },
          { id:'SLEEP',    label:'Sleep'   },
          { id:'RESTART',  label:'Restart' },
          { id:'SHUTDOWN', label:'Shutdown'},
        ].map(({ id, label }) => (
          <button key={id} id={`btn-cmd-${device.id}-${id.toLowerCase()}`}
            onClick={() => onCommand(id)} disabled={!isOnline}
            className="btn-ghost !text-xs !px-3 !py-1.5 !w-auto !min-h-0 disabled:opacity-30 disabled:cursor-not-allowed">
            {label}
          </button>
        ))}
      </div>
    </motion.div>
  )
}
