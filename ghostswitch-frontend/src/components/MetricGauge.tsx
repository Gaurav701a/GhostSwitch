interface Props {
  value: number        // 0-100
  label: string
  color?: string       // stroke color hex or CSS var
  size?: number        // svg size in px
  unit?: string
}

export function MetricGauge({ value, label, color = '#00f5ff', size = 110, unit = '%' }: Props) {
  const r            = (size - 16) / 2
  const circumference = 2 * Math.PI * r
  const progress      = Math.max(0, Math.min(100, value))
  const offset        = circumference - (progress / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2} cy={size / 2} r={r}
            strokeWidth={8} fill="none"
            className="ring-track"
          />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            strokeWidth={8} fill="none"
            stroke={color}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="ring-bar"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-white">{value.toFixed(0)}</span>
          <span className="text-xs text-slate-400">{unit}</span>
        </div>
      </div>
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</span>
    </div>
  )
}
