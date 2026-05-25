import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'
import { create } from 'zustand'

// ── Toast Store ────────────────────────────────────────────────────────────
export interface Toast { id: string; type: 'success' | 'error' | 'info'; message: string }

interface ToastStore {
  toasts: Toast[]
  add: (t: Omit<Toast, 'id'>) => void
  remove: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (t) => {
    const id = Math.random().toString(36).slice(2)
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 4000)
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}))

export const toast = {
  success: (message: string) => useToastStore.getState().add({ type: 'success', message }),
  error:   (message: string) => useToastStore.getState().add({ type: 'error',   message }),
  info:    (message: string) => useToastStore.getState().add({ type: 'info',    message }),
}

// ── Toast UI ───────────────────────────────────────────────────────────────
const icons = {
  success: <CheckCircle size={18} className="text-emerald-400" />,
  error:   <XCircle    size={18} className="text-red-400"     />,
  info:    <AlertCircle size={18} className="text-cyan-400"   />,
}

const borders = {
  success: 'border-emerald-500/30 bg-emerald-500/8',
  error:   'border-red-500/30    bg-red-500/8',
  info:    'border-cyan-500/30   bg-cyan-500/8',
}

export function ToastContainer() {
  const { toasts, remove } = useToastStore()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0,  scale: 1    }}
            exit={{    opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`glass border flex items-start gap-3 px-4 py-3 rounded-xl pointer-events-auto shadow-xl ${borders[t.type]}`}
          >
            <span className="mt-0.5 flex-shrink-0">{icons[t.type]}</span>
            <p className="flex-1 text-sm text-slate-200">{t.message}</p>
            <button onClick={() => remove(t.id)} className="text-slate-500 hover:text-slate-300 transition-colors mt-0.5">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
