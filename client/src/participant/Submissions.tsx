import { useState, type FormEvent } from 'react'
import { CheckCircle2, Clock3, Send, Code2 } from 'lucide-react'
import StatusBadge from './components/StatusBadge'
import StatCard from './components/StatCard'

type SubmissionStatus = 'pending' | 'approved' | 'rejected'

type Submission = {
  id: number
  milestone: string
  title: string
  description: string
  repository: string
  status: SubmissionStatus
  submittedAt: string
  feedback?: string
}

const milestoneOptions = [
  { value: 'Original Day 18', label: 'Original Day 18' },
  { value: 'Original Day 33', label: 'Original Day 33' },
  { value: 'Original Day 48', label: 'Original Day 48' },
  { value: 'Original Day 58', label: 'Original Day 58' },
  { value: 'Original Day 68', label: 'Original Day 68' },
  { value: 'Original Day 81', label: 'Original Day 81' },
  { value: 'Final Capstone - Day 90', label: 'Final Capstone - Day 90' },
]

export default function Submissions() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [milestone, setMilestone] = useState(milestoneOptions[0].value)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [repository, setRepository] = useState('')
  const [message, setMessage] = useState('')

  const approvedCount = submissions.filter((item) => item.status === 'approved').length
  const pendingCount = submissions.filter((item) => item.status === 'pending').length

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(repository.trim())) {
      setMessage('Enter a valid GitHub repository URL.')
      return
    }

    const newSubmission: Submission = {
      id: Date.now(),
      milestone,
      title: title.trim(),
      description: description.trim(),
      repository: repository.trim(),
      status: 'pending',
      submittedAt: new Date().toLocaleString(),
    }

    setSubmissions((current) => [newSubmission, ...current])
    setTitle('')
    setDescription('')
    setRepository('')
    setMessage('Your demo submission has been added to this page.')
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-blue-400">MILESTONE ASSESSMENT</p>
        <h1 className="mt-2 text-3xl font-bold text-white">My submissions</h1>
        <p className="mt-2 text-slate-400">
          Submit milestone projects for administrator review.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total submissions" value={submissions.length} description="Current session" icon={Code2} />
        <StatCard title="Pending review" value={pendingCount} description="Awaiting review" icon={Clock3} iconColor="text-amber-400" />
        <StatCard title="Approved" value={approvedCount} description="Verified submissions" icon={CheckCircle2} iconColor="text-emerald-400" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <div>
            <h2 className="text-xl font-semibold text-white">New submission</h2>
            <p className="mt-1 text-sm text-slate-400">Provide your milestone project details.</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Milestone</label>
            <select
              value={milestone}
              onChange={(event) => setMilestone(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              {milestoneOptions.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Project title</label>
            <input
              required
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter your project title"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">Project description</label>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Explain what you built and what you learned..."
              className="w-full resize-y rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">GitHub repository URL</label>
            <input
              required
              type="url"
              value={repository}
              onChange={(event) => setRepository(event.target.value)}
              placeholder="https://github.com/username/repository"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {message && (
            <p className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-3 text-sm text-blue-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500"
          >
            <Send size={17} /> Submit project
          </button>
          <p className="text-xs leading-5 text-amber-400">
            Demo mode: submissions are held in page memory and disappear when you refresh.
            Administrator review is not connected yet.
          </p>
        </form>

        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <h2 className="text-xl font-semibold text-white">Submission history</h2>
          <p className="mt-1 text-sm text-slate-400">Track your submitted milestone projects.</p>

          {submissions.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <Code2 className="mx-auto h-9 w-9 text-slate-600" />
              <p className="mt-3 font-medium text-slate-300">No submissions yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Your submissions will appear here after you submit a project.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {submissions.map((item) => (
                <article key={item.id} className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-400">{item.milestone}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="mt-3 font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{item.description}</p>
                  <a
                    href={item.repository}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block break-all text-sm text-blue-400 hover:text-blue-300"
                  >
                    {item.repository}
                  </a>
                  <p className="mt-3 text-xs text-slate-500">Submitted: {item.submittedAt}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}