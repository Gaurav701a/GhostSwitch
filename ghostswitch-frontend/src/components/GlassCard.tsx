import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: 'cyan' | 'violet' | 'green'
  onClick?: () => void
}

export function GlassCard({ children, className = '', hover = false, glow, onClick }: Props) {
  const glowClass = glow === 'cyan' ? 'glow-cyan' : glow === 'violet' ? 'glow-violet' : glow === 'green' ? 'glow-green' : ''

  return (
    <motion.div
      onClick={onClick}
      className={`glass ${hover ? 'glass-hover cursor-pointer' : ''} ${glowClass} p-6 ${className}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
