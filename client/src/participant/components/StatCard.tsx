import type { LucideIcon } from 'lucide-react'

type StatCardProps = {
  title: string
  value: string | number
  description: string
  icon: LucideIcon
  iconColor?: string
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = 'text-blue-400',
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className={`h-5 w-5 ${iconColor}`} />
      </div>
      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  )
}