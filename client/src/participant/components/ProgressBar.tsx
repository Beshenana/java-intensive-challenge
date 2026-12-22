type ProgressBarProps = {
  value: number
  label?: string
  showPercentage?: boolean
  color?: string
}

export default function ProgressBar({
  value,
  label,
  showPercentage = true,
  color = 'bg-blue-500',
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, value))

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="mb-2 flex items-center justify-between gap-3">
          {label && <span className="text-sm text-slate-300">{label}</span>}
          {showPercentage && (
            <span className="text-sm font-semibold text-white">
              {percentage}%
            </span>
          )}
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}