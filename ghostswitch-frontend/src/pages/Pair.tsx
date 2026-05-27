import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Server, Copy, Check, RefreshCw } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { generatePairingCode } from '../api'
import { toast } from '../components/Toast'

export default function Pair() {
  const [code,    setCode]    = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied,  setCopied]  = useState(false)

  async function handleGenerate() {
    setLoading(true)
    try {
      const res = await generatePairingCode()
      setCode(res.data.data.code)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not generate code')
    } finally {
      setLoading(false)
    }
  }

  function copyCode() {
    if (!code) return
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Pairing code copied!')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Pair a Device</h1>
        <p className="text-slate-400 text-sm mt-1">Connect your laptop agent to GhostSwitch</p>
      </div>

      <GlassCard glow="cyan">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background:'linear-gradient(135deg,#00f5ff20,#00f5ff08)', border:'1px solid rgba(0,245,255,0.2)' }}>
            <Server size={22} className="text-cyan-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white mb-1">Generate Pairing Code</h2>
            <p className="text-sm text-slate-400 mb-5">
              Click generate to get a 6-digit code. Then on your laptop, run:
              <code className="ml-2 px-2 py-0.5 rounded text-cyan-400 text-xs"
                style={{ background:'rgba(0,245,255,0.08)', border:'1px solid rgba(0,245,255,0.15)' }}>
                node pairing.js
              </code>
              and enter the code.
            </p>

            <AnimatePresence mode="wait">
              {code ? (
                <motion.div key="code"
                  initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex gap-2">
                      {code.split('').map((d, i) => (
                        <motion.div key={i}
                          initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
                          transition={{ delay: i * 0.06 }}
                          className="w-9 h-12 sm:w-11 sm:h-14 flex items-center justify-center rounded-lg sm:rounded-xl text-xl sm:text-2xl font-bold text-cyan-400"
                          style={{ background:'rgba(0,245,255,0.08)', border:'1px solid rgba(0,245,255,0.25)',
                            boxShadow:'0 0 12px rgba(0,245,255,0.15)' }}>
                          {d}
                        </motion.div>
                      ))}
                    </div>
                    <button id="btn-copy-code" onClick={copyCode}
                      className="p-2.5 rounded-xl transition-all"
                      style={{ background:'rgba(0,245,255,0.08)', border:'1px solid rgba(0,245,255,0.2)' }}>
                      {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} className="text-cyan-400" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">⏱ Code expires in 5 minutes</p>
                </motion.div>
              ) : (
                <motion.div key="btn" initial={{ opacity:0 }} animate={{ opacity:1 }}>
                  <button id="btn-generate-code" onClick={handleGenerate} disabled={loading} className="btn-primary">
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" />
                        Generating…
                      </span>
                    ) : 'Generate Code'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {code && (
              <button id="btn-regen-code" onClick={handleGenerate} disabled={loading}
                className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                Generate new code
              </button>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Steps */}
      <GlassCard>
        <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Setup Steps</h3>
        <div className="space-y-4">
          {[
            { n:'1', title:'Download the Agent', desc:'Clone the repo and go to the ghostswitch-agent/ directory.' },
            { n:'2', title:'Install dependencies', desc:'Run npm install in the agent directory.' },
            { n:'3', title:'Run the pairing wizard', desc:'Execute node pairing.js and enter the code above.' },
            { n:'4', title:'Start the agent', desc:'Run node agent.js — it will connect and appear online here.' },
          ].map(({ n, title, desc }) => (
            <div key={n} className="flex gap-4">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-gray-900"
                style={{ background:'linear-gradient(135deg,#00f5ff,#0891b2)' }}>{n}</div>
              <div>
                <div className="text-sm font-medium text-white">{title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
