
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { apiRequest } from '../lib/api'

type ChallengeDay = {
  id: string
  originalDayNumber: number
  title: string
  phaseId: string
  phaseNumber: number
  phaseTitle: string
}

type IntensiveDay = {
  id: string
  dayNumber: number
  title: string
  description: string | null
  startOriginalDay: number
  endOriginalDay: number
}

type IntensiveDayResponse = {
  intensiveDay: IntensiveDay
  challengeDays: ChallengeDay[]
}

export default function Tasks() {
  const { dayNumber } = useParams()
  const day = Number(dayNumber)

  const [intensiveDay, setIntensiveDay] = useState<IntensiveDay | null>(null)
  const [challengeDays, setChallengeDays] = useState<ChallengeDay[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadIntensiveDay() {
      if (!Number.isInteger(day) || day < 1 || day > 9) {
        setError('Invalid intensive day number.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const response = await apiRequest<IntensiveDayResponse>(
          `/api/curriculum/intensive-days/${day}`,
        )

        if (!active) return

        setIntensiveDay(response.data?.intensiveDay ?? null)
        setChallengeDays(response.data?.challengeDays ?? [])
      } catch (err) {
        if (!active) return

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load this intensive day.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadIntensiveDay()

    return () => {
      active = false
    }
  }, [day])

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-slate-300">
        <LoaderCircle className="animate-spin text-blue-400" />
        Loading original challenges...
      </div>
    )
  }

  if (error || !intensiveDay) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <AlertCircle className="mb-3 text-red-400" />
        <p className="font-semibold text-red-400">
          Unable to display challenges
        </p>
        <p className="mt-2 text-sm text-slate-400">
          {error || 'The requested intensive day was not found.'}
        </p>
        <Link
          to="/challenge"
          className="mt-4 inline-flex items-center gap-2 text-sm text-blue-400"
        >
          <ArrowLeft size={16} /> Back to roadmap
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link
        to="/challenge"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} /> Back to roadmap
      </Link>

      <header>
        <p className="text-sm font-semibold text-blue-400">
          INTENSIVE DAY {intensiveDay.dayNumber}
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          {intensiveDay.title}
        </h1>

        <p className="mt-2 text-slate-400">
          Original Days {intensiveDay.startOriginalDay}–
          {intensiveDay.endOriginalDay}
        </p>

        {intensiveDay.description && (
          <p className="mt-3 leading-6 text-slate-400">
            {intensiveDay.description}
          </p>
        )}
      </header>

      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/70 p-4">
        <div>
          <p className="text-sm text-slate-400">Original challenges</p>
          <p className="mt-1 text-xl font-bold text-white">
            {challengeDays.length} of 10
          </p>
        </div>
        <BookOpen className="h-7 w-7 text-blue-400" />
      </div>

      {challengeDays.length === 0 ? (
        <p className="rounded-xl border border-white/10 p-5 text-slate-400">
          No original challenges were found for this stage.
        </p>
      ) : (
        <section className="space-y-3">
          {challengeDays.map((challenge) => (
            <article
              key={challenge.id}
              className="rounded-xl border border-white/10 bg-slate-900/70 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 font-bold text-blue-400">
                    {challenge.originalDayNumber}
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Original Day {challenge.originalDayNumber}
                    </p>

                    <h2 className="mt-1 font-semibold text-white">
                      {challenge.title}
                    </h2>

                    <p className="mt-2 text-xs text-slate-400">
                      Phase {challenge.phaseNumber}: {challenge.phaseTitle}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/challenge/original-day/${challenge.originalDayNumber}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
                >
                  Open challenge <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
