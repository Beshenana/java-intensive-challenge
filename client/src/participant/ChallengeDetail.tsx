
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Editor from '@monaco-editor/react'
import {
  ArrowLeft,
  BookOpen,
  Flag,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Code2,
  Save,
} from 'lucide-react'
import { apiRequest } from '../lib/api'

type ChallengeDayData = {
  id: string
  originalDayNumber: number
  title: string
  rawMarkdown: string
  intensiveDayId: string
  intensiveDayNumber: number
  phaseId: string
  phaseNumber: number
  phaseTitle: string
  phaseDescription: string | null
}

type ChallengeTask = {
  id: string
  taskNumber: number
  title: string
  description: string | null
  isRequired: boolean
}

type Milestone = {
  id: string
  milestoneNumber: number
  title: string
  description: string | null
}

type ChallengeResponse = {
  challengeDay: ChallengeDayData
  tasks: ChallengeTask[]
  milestone: Milestone | null
}

type SolutionResponse = {
  originalDayNumber: number
  code: string | null
  updatedAt: string | null
  saved: boolean
}

type SaveSolutionResponse = {
  id: string
  originalDayNumber: number
  updatedAt: string
  saved: boolean
}

type SaveStatus = 'idle' | 'loading' | 'saving' | 'saved' | 'error'

const DEFAULT_JAVA_CODE =
  '// Write your Java solution here\n\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}'

function getInitialCode(markdown: string): string {
  const javaCode = markdown.match(
    /```(?:java)?[^\n]*\n([\s\S]*?)```/i,
  )

  return javaCode?.[1]?.trim() || DEFAULT_JAVA_CODE
}

export default function ChallengeDetail() {
  const { dayNumber } = useParams()
  const day = Number(dayNumber)

  const [challenge, setChallenge] = useState<ChallengeResponse | null>(null)
  const [editorCode, setEditorCode] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const [lastSaved, setLastSaved] = useState<string | null>(null)

  // Load the original challenge and the student's saved solution.
  useEffect(() => {
    let active = true

    async function loadChallenge() {
      if (!Number.isInteger(day) || day < 1 || day > 90) {
        setError('Invalid original challenge day.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')
        setSaveStatus('loading')
        setSaveMessage('')
        setLastSaved(null)
        setChallenge(null)
        setEditorCode('')

        const response = await apiRequest<ChallengeResponse>(
          `/api/curriculum/challenge-days/${day}`,
        )

        if (!active) return

        const data = response.data ?? null

        if (!data) {
          throw new Error('Challenge data was not returned.')
        }

        setChallenge(data)

        // Use the official Markdown code block as the initial editor content.
        const initialCode = getInitialCode(
          data.challengeDay.rawMarkdown,
        )

        setEditorCode(initialCode)

        // Load this student's saved code for this original challenge day.
        try {
          const solutionResponse = await apiRequest<SolutionResponse>(
            `/api/solutions/${day}`,
          )

          if (!active) return

          const solution = solutionResponse.data

          if (solution?.saved && solution.code !== null) {
            setEditorCode(solution.code)
            setLastSaved(solution.updatedAt)
            setSaveStatus('saved')
            setSaveMessage('Your saved solution has been loaded.')
          } else {
            setSaveStatus('idle')
            setSaveMessage('No saved solution yet.')
          }
        } catch (solutionError) {
          if (!active) return

          setSaveStatus('error')
          setSaveMessage(
            solutionError instanceof Error
              ? `Could not load saved code: ${solutionError.message}`
              : 'Could not load your saved code.',
          )
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load this challenge.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadChallenge()

    return () => {
      active = false
    }
  }, [day])

  // Save the current student's code for this original challenge day.
  async function handleSaveSolution() {
    if (!Number.isInteger(day) || day < 1 || day > 90) {
      setSaveStatus('error')
      setSaveMessage('Invalid challenge day.')
      return
    }

    try {
      setSaveStatus('saving')
      setSaveMessage('Saving your solution...')

      const response = await apiRequest<SaveSolutionResponse>(
        `/api/solutions/${day}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            code: editorCode,
          }),
        },
      )

      if (!response.data) {
        throw new Error('The server did not confirm the saved solution.')
      }

      setSaveStatus('saved')
      setLastSaved(response.data.updatedAt)
      setSaveMessage('Your solution has been saved successfully.')
    } catch (err) {
      setSaveStatus('error')
      setSaveMessage(
        err instanceof Error
          ? err.message
          : 'Unable to save your solution.',
      )
    }
  }

  function handleEditorChange(value: string | undefined) {
    setEditorCode(value ?? '')
    setSaveStatus('idle')
    setSaveMessage('You have unsaved changes.')
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-slate-300">
        <LoaderCircle className="animate-spin text-blue-400" />
        Loading original challenge...
      </div>
    )
  }

  if (error || !challenge) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <AlertCircle className="mb-3 text-red-400" />

        <h2 className="font-semibold text-red-400">
          Unable to load challenge
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          {error || 'Challenge not found.'}
        </p>

        <Link
          to="/challenge"
          className="mt-4 inline-flex items-center gap-2 text-sm text-blue-400"
        >
          <ArrowLeft size={16} />
          Back to roadmap
        </Link>
      </div>
    )
  }

  const { challengeDay, tasks, milestone } = challenge

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        to={`/challenge/day/${challengeDay.intensiveDayNumber}`}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to Intensive Day {challengeDay.intensiveDayNumber}
      </Link>

      {/* Challenge information */}
      <header className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <p className="text-sm font-semibold text-blue-400">
          ORIGINAL CHALLENGE DAY {challengeDay.originalDayNumber}
        </p>

        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          {challengeDay.title}
        </h1>

        <p className="mt-3 text-sm text-slate-400">
          Phase {challengeDay.phaseNumber}: {challengeDay.phaseTitle}
        </p>

        <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-400">
          <span className="rounded-lg bg-slate-800 px-3 py-2">
            Intensive Day {challengeDay.intensiveDayNumber}
          </span>

          <span className="rounded-lg bg-slate-800 px-3 py-2">
            {tasks.length} actionable TODO tasks
          </span>
        </div>
      </header>

      {/* Milestone information */}
      {milestone && (
        <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
          <div className="flex items-start gap-3">
            <Flag className="mt-1 shrink-0 text-amber-400" />

            <div>
              <p className="font-semibold text-amber-400">
                Milestone {milestone.milestoneNumber}
              </p>

              <h2 className="mt-1 font-semibold text-white">
                {milestone.title}
              </h2>

              {milestone.description && (
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {milestone.description}
                </p>
              )}

              <p className="mt-3 text-xs text-amber-300">
                This milestone requires submission and admin review.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Actionable tasks */}
      {tasks.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle2 className="text-emerald-400" />

            <h2 className="font-semibold text-white">
              Actionable TODO tasks
            </h2>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-white/5 bg-slate-800/60 p-4"
              >
                <p className="font-medium text-white">
                  Task {task.taskNumber}: {task.title}
                </p>

                {task.description && (
                  <p className="mt-2 text-sm text-slate-400">
                    {task.description}
                  </p>
                )}

                <p className="mt-2 text-xs text-slate-500">
                  {task.isRequired ? 'Required task' : 'Optional task'}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Official challenge instructions */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70">
        <div className="flex items-center gap-3 border-b border-white/10 p-5">
          <BookOpen className="text-blue-400" />

          <div>
            <h2 className="font-semibold text-white">
              Official challenge instructions
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Original curriculum content
            </p>
          </div>
        </div>

        <div className="challenge-markdown p-5 sm:p-8">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="mb-5 mt-2 text-2xl font-bold text-white">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="mb-4 mt-8 border-b border-white/10 pb-2 text-xl font-semibold text-white">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="mb-3 mt-6 text-lg font-semibold text-slate-100">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="my-3 leading-7 text-slate-300">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="my-4 list-disc space-y-2 pl-6 text-slate-300">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="my-4 list-decimal space-y-2 pl-6 text-slate-300">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="leading-7">{children}</li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-4 border-l-4 border-blue-500/50 bg-blue-500/5 py-2 pl-4 text-slate-300">
                  {children}
                </blockquote>
              ),
              pre: ({ children }) => (
                <pre className="my-5 overflow-x-auto rounded-xl border border-white/10 bg-slate-950 p-4 text-sm leading-6 text-emerald-300">
                  {children}
                </pre>
              ),
              code: ({ className, children }) => (
                <code
                  className={
                    className
                      ? `${className} font-mono`
                      : 'rounded bg-slate-800 px-1.5 py-0.5 font-mono text-sm text-emerald-300'
                  }
                >
                  {children}
                </code>
              ),
              table: ({ children }) => (
                <div className="my-5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    {children}
                  </table>
                </div>
              ),
              th: ({ children }) => (
                <th className="border border-white/10 bg-slate-800 p-3 font-semibold text-white">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-white/10 p-3 text-slate-300">
                  {children}
                </td>
              ),
              a: ({ children, href }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 underline hover:text-blue-300"
                >
                  {children}
                </a>
              ),
              hr: () => <hr className="my-8 border-white/10" />,
            }}
          >
            {challengeDay.rawMarkdown}
          </ReactMarkdown>
        </div>
      </section>

      {/* Editable Java workspace */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <Code2 className="text-blue-400" />

            <div>
              <h2 className="font-semibold text-white">
                Java Coding Workspace
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Write your solution for Original Day {challengeDay.originalDayNumber}.
              </p>
            </div>
          </div>

          <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-xs text-blue-400">
            Java
          </span>
        </div>

        <div className="p-3 sm:p-5">
          <Editor
            height="480px"
            language="java"
            theme="vs-dark"
            value={editorCode}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              wordWrap: 'on',
              automaticLayout: true,
              scrollBeyondLastLine: false,
              tabSize: 4,
              padding: { top: 16 },
              suggestOnTriggerCharacters: true,
              quickSuggestions: true,
              formatOnPaste: true,
              formatOnType: true,
            }}
          />
        </div>

        {/* Save controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 p-5">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            {saveStatus === 'loading' && (
              <LoaderCircle size={16} className="shrink-0 animate-spin text-blue-400" />
            )}

            {saveStatus === 'saving' && (
              <LoaderCircle size={16} className="shrink-0 animate-spin text-blue-400" />
            )}

            {saveStatus === 'saved' && (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
            )}

            {saveStatus === 'error' && (
              <AlertCircle size={16} className="shrink-0 text-red-400" />
            )}

            {saveStatus === 'idle' && (
              <Code2 size={16} className="shrink-0 text-slate-400" />
            )}

            <div className="min-w-0">
              <p
                className={
                  saveStatus === 'error'
                    ? 'text-red-400'
                    : saveStatus === 'saved'
                      ? 'text-emerald-400'
                      : 'text-slate-400'
                }
              >
                {saveMessage || 'Your code is not saved yet.'}
              </p>

              {lastSaved && (
                <p className="mt-1 text-xs text-slate-500">
                  Last saved: {new Date(lastSaved).toLocaleString()}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveSolution}
            disabled={saveStatus === 'saving' || saveStatus === 'loading'}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saveStatus === 'saving' ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saveStatus === 'saving' ? 'Saving...' : 'Save Solution'}
          </button>
        </div>
      </section>
    </div>
  )
}
