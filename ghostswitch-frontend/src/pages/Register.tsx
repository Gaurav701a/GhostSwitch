import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, UserPlus } from 'lucide-react'
import { register } from '../api'
import { useAuthStore } from '../store/authStore'
import { toast } from '../components/Toast'

export default function Register() {
  const [form, setForm]     = useState({ username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const setAuth   = useAuthStore((s) => s.setAuth)
  const navigate  = useNavigate()

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res  = await register(form.username, form.email, form.password)
      const data = res.data.data
      setAuth(data.user, data.accessToken)
      toast.success('Account created! Welcome aboard 🚀')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="cyber-bg min-h-screen flex items-center justify-center px-4">
      <div className="fixed top-20 right-20 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle,#8b5cf6,transparent)' }} />
      <div className="fixed bottom-20 left-20 w-80 h-80 rounded-full opacity-8 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle,#00f5ff,transparent)' }} />

      <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.5 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background:'linear-gradient(135deg,#8b5cf6,#6d28d9)', boxShadow:'0 0 32px rgba(139,92,246,0.4)' }}>
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Create account</h1>
          <p className="text-slate-400 mt-1">Join GhostSwitch</p>
        </div>

        <div className="glass p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { id:'input-username', label:'Username', key:'username', type:'text',     ph:'Choose a username' },
              { id:'input-email',    label:'Email',    key:'email',    type:'email',    ph:'your@email.com'    },
              { id:'input-password', label:'Password', key:'password', type:'password', ph:'Min. 8 characters'  },
            ].map(({ id, label, key, type, ph }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
                <input id={id} type={type} value={form[key as keyof typeof form]}
                  onChange={update(key as keyof typeof form)}
                  className="gs-input" placeholder={ph} required />
              </div>
            ))}

            <button id="btn-register" type="submit" disabled={loading} className="btn-primary w-full mt-2"
              style={{ background:'linear-gradient(135deg,#8b5cf6,#6d28d9)', boxShadow:'0 0 16px rgba(139,92,246,0.35)' }}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Creating…
                </span>
              ) : (
                <span className="flex items-center gap-2"><UserPlus size={16} /> Create Account</span>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Have an account?{' '}
            <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
