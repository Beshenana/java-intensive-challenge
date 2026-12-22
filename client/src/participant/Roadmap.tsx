
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Map as MapIcon,
  LoaderCircle,
  AlertCircle,
  Flag,
  Lock,
  Clock3,
  CheckCircle2,
} from 'lucide-react'
import { Link } from 'react-router'
import { apiRequest } from '../lib/api'
import ProgressBar from './components/ProgressBar'

type IntensiveDay = {
  id: string
  dayNumber: number
  title: string
  description: string | null
  startOriginalDay: number
  endOriginalDay: number
}

type Milestone = {
  id: string
  milestoneNumber: number
  title: string
  description: string | null
  originalDayNumber: number
}

type StageStatus = 'locked' | 'unlocked' | 'in_progress' | 'completed'

type StageProgress = {
  id: string
  dayNumber: number
  title: string
  startOriginalDay: number
  endOriginalDay: number
  status: StageStatus
  unlocked: boolean
  totalChallengeDays: number
  completedChallengeDays: number
  progressPercentage: number
}

type ChallengeDayProgress = {
  id: string
  originalDayNumber: number
  status: 'not_started' | 'in_progress' | 'completed'
  verificationRequired: boolean
}

type RoadmapData = {
  intensiveDays: IntensiveDay[]
}

type MilestonesData = {
  milestones: Milestone[]
}

type ProgressData = {
  intensiveDays: StageProgress[]
  challengeDays: ChallengeDayProgress[]
}

function StageStatusBadge({ status }: { status: StageStatus }) {
  const styles: Record<StageStatus, string> = {
    locked: 'border-slate-700 bg-slate-800 text-slate-400',
    unlocked: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-400',
    in_progress: 'border-blue-500/20 bg-blue-500/10 text-blue-400',
    completed: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  }

  const labels: Record<StageStatus, string> = {
    locked: 'Locked',
    unlocked: 'Unlocked',
    in_progress: 'In progress',
    completed: 'Completed',
  }

  const icons = {
    locked: Lock,
    unlocked: Clock3,
    in_progress: Clock3,
    completed: CheckCircle2,
  }

  const Icon = icons[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      <Icon size={13} />
      {labels[status]}
    </span>
  )
}

export default function Roadmap() {
  const [days, setDays] = useState<IntensiveDay[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [progress, setProgress] = useState<ProgressData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadRoadmap() {
      try {
        setLoading(true)
        setError('')

        const [daysResponse, milestonesResponse, progressResponse] =
          await Promise.all([
            apiRequest<RoadmapData>('/api/curriculum/intensive-days'),
            apiRequest<MilestonesData>('/api/curriculum/milestones'),
            apiRequest<ProgressData>('/api/progress'),
          ])

        if (!active) return

        setDays(daysResponse.data?.intensiveDays ?? [])
        setMilestones(milestonesResponse.data?.milestones ?? [])
        setProgress(progressResponse.data ?? null)
      } catch (err) {
        if (!active) return

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load the challenge roadmap.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadRoadmap()

    return () => {
      active = false
    }
  }, [])

  const progressByDay = new globalThis.Map<number, StageProgress>(
    (progress?.intensiveDays ?? []).map(
      (day) => [day.dayNumber, day] as const,
    ),
  )

  const challengeProgressByDay =
    new globalThis.Map<number, ChallengeDayProgress>(
      (progress?.challengeDays ?? []).map(
        (day) => [day.originalDayNumber, day] as const,
      ),
    )

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-blue-400">
          YOUR LEARNING PATH
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Challenge roadmap
        </h1>

        <p className="mt-2 text-slate-400">
          Explore all nine intensive stages of the official Java challenge.
          Each stage contains ten original challenge days.
        </p>
      </header>

      {loading && (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-slate-300">
          <LoaderCircle className="animate-spin text-blue-400" />
          Loading your challenge roadmap...
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
          <AlertCircle className="mt-0.5 shrink-0 text-red-400" />

          <div>
            <p className="font-semibold text-red-400">
              Could not load the roadmap
            </p>

            <p className="mt-1 text-sm text-slate-400">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-3 text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {!loading && !error && (
        <>
          <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">
                  Official curriculum
                </p>

                <p className="mt-1 text-2xl font-bold text-white">
                  {days.length} intensive stages
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  {days.reduce(
                    (total, day) =>
                      total +
                      day.endOriginalDay -
                      day.startOriginalDay +
                      1,
                    0,
                  )}{' '}
                  original challenge days
                </p>
              </div>

              <MapIcon className="h-8 w-8 text-blue-400" />
            </div>
          </section>

          {days.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-slate-400">
              No curriculum stages are currently available.
            </div>
          ) : (
            <section className="space-y-4">
              {days.map((day) => {
                const stage = progressByDay.get(day.dayNumber)

                const status = stage?.status ?? 'locked'
                const unlocked = stage?.unlocked ?? false

                const dayMilestones = milestones.filter(
                  (milestone) =>
                    milestone.originalDayNumber >= day.startOriginalDay &&
                    milestone.originalDayNumber <= day.endOriginalDay,
                )

                return (
                  <article
                    key={day.id}
                    className={`rounded-2xl border bg-slate-900/70 p-5 ${
                      status === 'completed'
                        ? 'border-emerald-500/20'
                        : status === 'in_progress'
                          ? 'border-blue-500/20'
                          : 'border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 font-bold text-blue-400">
                          {day.dayNumber}
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Intensive Day {day.dayNumber}
                          </p>

                          <h2 className="mt-1 font-semibold text-white">
                            {day.title}
                          </h2>

                          <p className="mt-1 text-sm text-slate-400">
                            Original Days {day.startOriginalDay}–
                            {day.endOriginalDay}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <StageStatusBadge status={status} />

                        {unlocked ? (
                          <Link
                            to={`/challenge/day/${day.dayNumber}`}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
                          >
                            Explore <ArrowRight size={16} />
                          </Link>
                        ) : (
                          <span
                            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"
                            title="Complete the previous stage to unlock this stage."
                          >
                            <Lock size={15} />
                            Locked
                          </span>
                        )}
                      </div>
                    </div>

                    {day.description && (
                      <p className="mt-4 text-sm leading-6 text-slate-400">
                        {day.description}
                      </p>
                    )}

                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400">
                          Challenge days completed
                        </span>

                        <span className="font-semibold text-white">
                          {stage?.completedChallengeDays ?? 0}/
                          {stage?.totalChallengeDays ?? 10}
                        </span>
                      </div>

                      <ProgressBar
                        value={stage?.progressPercentage ?? 0}
                        showPercentage
                      />
                    </div>

                    {dayMilestones.map((milestone) => {
                      const milestoneProgress =
                        challengeProgressByDay.get(
                          milestone.originalDayNumber,
                        )

                      const verified =
                        milestoneProgress?.status === 'completed'

                      return (
                        <div
                          key={milestone.id}
                          className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"
                        >
                          <div className="flex items-start gap-3">
                            <Flag
                              size={18}
                              className="mt-0.5 shrink-0 text-amber-400"
                            />

                            <div>
                              <p className="text-sm font-semibold text-amber-400">
                                Milestone {milestone.milestoneNumber} ·
                                Original Day {milestone.originalDayNumber}
                              </p>

                              <p className="mt-1 text-sm text-slate-300">
                                {milestone.title}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 text-xs font-semibold ${
                              verified
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }`}
                          >
                            {verified ? 'Verified' : 'Pending'}
                          </span>
                        </div>
                      )
                    })}
                  </article>
                )
              })}
            </section>
          )}

          <p className="text-xs leading-5 text-slate-500">
            Curriculum information comes from the official imported challenge.
            Stage completion and unlocking are calculated from your recorded
            participant progress.
          </p>
        </>
      )}
    </div>
  )
}
