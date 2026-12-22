
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Target,
  Trophy,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { Link } from 'react-router'
import StatCard from './components/StatCard'
import ProgressBar from './components/ProgressBar'
import StatusBadge from './components/StatusBadge'
import { apiRequest } from '../lib/api'

type DayStatus = 'not_started' | 'in_progress' | 'completed'

type IntensiveStatus = DayStatus | 'locked' | 'unlocked'

type ChallengeDayProgress = {
  id: string
  originalDayNumber: number
  intensiveDayId: string | null
  title: string
  status: DayStatus
  verificationRequired: boolean
  totalRequiredTasks: number
  completedRequiredTasks: number
  progressPercentage: number
}

type IntensiveDayProgress = {
  id: string
  dayNumber: number
  title: string
  startOriginalDay: number
  endOriginalDay: number
  status: IntensiveStatus
  unlocked: boolean
  totalChallengeDays: number
  completedChallengeDays: number
  progressPercentage: number
}

type ProgressData = {
  summary: {
    totalIntensiveDays: number
    completedIntensiveDays: number
    totalChallengeDays: number
    completedChallengeDays: number
    overallPercentage: number
  }
  intensiveDays: IntensiveDayProgress[]
  challengeDays: ChallengeDayProgress[]
}

export default function Dashboard() {
  const [progress, setProgress] = useState<ProgressData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProgress() {
      try {
        setLoading(true)
        setError('')

        const response = await apiRequest<ProgressData>('/api/progress')

        if (active) {
          setProgress(response.data ?? null)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your progress.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProgress()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-slate-300">
        <LoaderCircle className="animate-spin text-blue-400" />
        Loading your challenge progress...
      </div>
    )
  }

  if (error || !progress) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
        <AlertCircle className="mt-0.5 shrink-0 text-red-400" />
        <div>
          <p className="font-semibold text-red-400">
            Could not load your dashboard
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {error || 'No progress data was returned.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-sm font-semibold text-blue-400 hover:text-blue-300"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const { summary, intensiveDays, challengeDays } = progress

  const totalTasks = challengeDays.reduce(
    (total, day) => total + day.totalRequiredTasks,
    0,
  )

  const completedTasks = challengeDays.reduce(
    (total, day) => total + day.completedRequiredTasks,
    0,
  )

  const milestoneDays = challengeDays.filter(
    (day) =>
      day.verificationRequired &&
      day.originalDayNumber <= 81,
  )

  const completedMilestones = milestoneDays.filter(
    (day) => day.status === 'completed',
  ).length

  const currentIntensiveDay = intensiveDays.find(
    (day) => day.unlocked && day.status !== 'completed',
  )

  const currentChallengeDay = currentIntensiveDay
    ? challengeDays.find(
        (day) =>
          day.intensiveDayId === currentIntensiveDay.id &&
          day.status !== 'completed',
      )
    : undefined

  const recentDays = intensiveDays.slice(0, 4)

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-medium text-blue-400">
          PARTICIPANT OVERVIEW
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">
          Welcome back!
        </h1>
        <p className="mt-2 text-slate-400">
          Keep building your Java skills. Every completed task moves you forward.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Intensive days"
          value={`${summary.completedIntensiveDays}/${summary.totalIntensiveDays}`}
          description="Completed stages"
          icon={BookOpen}
        />

        <StatCard
          title="Tasks completed"
          value={`${completedTasks}/${totalTasks}`}
          description="Required tasks"
          icon={CheckCircle2}
          iconColor="text-emerald-400"
        />

        <StatCard
          title="Current streak"
          value="—"
          description="Streak tracking not connected"
          icon={Flame}
          iconColor="text-orange-400"
        />

        <StatCard
          title="Milestones"
          value={`${completedMilestones}/${milestoneDays.length}`}
          description="Verified milestones"
          icon={Trophy}
          iconColor="text-amber-400"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-blue-400">YOUR JOURNEY</p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                Challenge progress
              </h2>
            </div>

            <span className="text-sm font-semibold text-blue-400">
              {summary.overallPercentage}%
            </span>
          </div>

          <div className="mt-6">
            <ProgressBar
              value={summary.overallPercentage}
              label="Original challenge days completed"
            />
          </div>

          <div className="mt-5">
            <ProgressBar
              value={
                totalTasks > 0
                  ? Math.round((completedTasks / totalTasks) * 100)
                  : 0
              }
              label="Required tasks completed"
              color="bg-emerald-500"
            />
          </div>

          <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <div className="flex items-center gap-2 text-blue-300">
              <Target size={18} />
              <span className="font-semibold">Your next goal</span>
            </div>

            <p className="mt-2 text-sm text-slate-300">
              Complete all required tasks in your current intensive day to unlock the next one.
            </p>

            <Link
              to="/challenge"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              Open challenge roadmap <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <h2 className="text-xl font-semibold text-white">
            Current challenge
          </h2>

          {currentIntensiveDay && currentChallengeDay ? (
            <>
              <p className="mt-2 text-sm text-slate-400">
                Intensive Day {currentIntensiveDay.dayNumber} · Original Day{' '}
                {currentChallengeDay.originalDayNumber}
              </p>

              <h3 className="mt-1 text-lg font-semibold text-white">
                {currentChallengeDay.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                {currentChallengeDay.completedRequiredTasks} of{' '}
                {currentChallengeDay.totalRequiredTasks} required tasks completed.
              </p>

              <Link
                to={`/challenge/day/${currentChallengeDay.originalDayNumber}`}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Continue challenge <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <p className="mt-4 text-sm leading-6 text-slate-400">
              No active challenge day is currently available. Check your roadmap for your progress and next stage.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Roadmap overview
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your challenge stages
            </p>
          </div>

          <Link
            to="/challenge"
            className="text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            View all
          </Link>
        </div>

        <div className="space-y-3">
          {recentDays.map((day) => (
            <div
              key={day.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-slate-950/50 p-4"
            >
              <div>
                <p className="text-xs text-slate-500">
                  INTENSIVE DAY {day.dayNumber}
                </p>
                <p className="mt-1 font-medium text-white">
                  {day.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {day.completedChallengeDays}/{day.totalChallengeDays} challenge days completed
                </p>
              </div>

              <StatusBadge status={day.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
