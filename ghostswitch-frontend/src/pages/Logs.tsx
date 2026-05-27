import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ScrollText } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { getLogs } from '../api'
import { toast } from '../components/Toast'

export default function Logs() {
  const [logs,    setLogs]    = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLogs()
      .then((r) => setLogs(r.data.data?.content ?? []))
      .catch(() => toast.error('Could not load logs'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Activity Logs</h1>
        <p className="text-slate-400 text-sm mt-1">Audit trail of all actions and commands</p>
      </div>

      <GlassCard>
        {loading ? (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-white/3 animate-pulse" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16">
            <ScrollText size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400">No activity yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((log: any, i) => (
              <motion.div key={log.id}
                initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
                transition={{ delay: i * 0.03 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between py-3 px-3 sm:px-4 rounded-xl transition-colors hover:bg-white/3 gap-1 sm:gap-0">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: '#00f5ff', boxShadow:'0 0 6px #00f5ff' }} />
                  <div>
                    <span className="text-sm font-medium text-white">{log.action}</span>
                    {log.details && <span className="text-xs text-slate-500 ml-2">· {log.details}</span>}
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <div className="text-xs text-slate-500">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                  </div>
                  {log.ipAddress && <div className="text-xs text-slate-600">{log.ipAddress}</div>}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
