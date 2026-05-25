import { motion } from 'framer-motion'

interface Props {
  status: 'ONLINE' | 'OFFLINE'
  label?: boolean
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, label = true, size = 'md' }: Props) {
  const isOnline = status === 'ONLINE'
  const dotSize  = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex items-center justify-center">
        {isOnline && (
          <span className={`absolute inline-flex ${dotSize} rounded-full status-online ping-green opacity-75`} />
        )}
        <span className={`relative inline-flex ${dotSize} rounded-full ${isOnline ? 'status-online' : 'status-offline'}`} />
      </div>
      {label && (
        <span className={`text-xs font-semibold tracking-wider uppercase ${isOnline ? 'neon-green' : 'text-slate-500'}`}>
          {status}
        </span>
      )}
    </div>
  )
}
