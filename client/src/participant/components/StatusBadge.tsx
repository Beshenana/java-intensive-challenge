
type Status =
  | 'completed'
  | 'in_progress'
  | 'not_started'
  | 'unlocked'
  | 'locked'
  | 'pending'
  | 'approved'
  | 'rejected'

const styles: Record<Status, string> = {
  completed: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  in_progress: 'border-blue-500/20 bg-blue-500/10 text-blue-400',
  not_started: 'border-slate-700 bg-slate-800 text-slate-400',
  unlocked: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-400',
  locked: 'border-slate-700 bg-slate-800 text-slate-400',
  pending: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  approved: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  rejected: 'border-red-500/20 bg-red-500/10 text-red-400',
}

const labels: Record<Status, string> = {
  completed: 'Completed',
  in_progress: 'In progress',
  not_started: 'Not started',
  unlocked: 'Unlocked',
  locked: 'Locked',
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Needs changes',
}

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  )
}
