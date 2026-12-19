import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { CheckCircle2, Code2, Mail } from 'lucide-react'
import { useAuth } from './AuthContext'
import { ApiError } from '../lib/api'

export default function VerifyEmailPage() {
  const { verifyEmail } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const email = (
    location.state as { email?: string } | null
  )?.email

  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await verifyEmail(token.trim())
      setSuccess(true)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Verification failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D18] px-5 py-12 text-slate-100">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
            <Code2 size={27} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Java Challenge</h1>
            <p className="text-xs text-slate-400">90-Day Coding Challenge</p>
          </div>
        </Link>

        <section className="rounded-3xl border border-slate-800 bg-[#0D1525] p-7 shadow-xl sm:p-9">
          {success ? (
            <div className="text-center">
              <CheckCircle2 size={52} className="mx-auto text-emerald-400" />
              <h2 className="mt-5 text-2xl font-bold">
                Email verified!
              </h2>
              <p className="mt-3 text-sm text-slate-400">
                Your account is now active. You can sign in and continue.
              </p>
              <button
                onClick={() => navigate('/login', { replace: true })}
                className="mt-7 w-full rounded-xl bg-blue-600 py-3 font-semibold hover:bg-blue-500"
              >
                Continue to sign in
              </button>
            </div>
          ) : (
            <>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <Mail size={25} />
              </div>

              <h2 className="text-2xl font-bold">Verify your email</h2>
              <p className="mt-2 text-sm text-slate-400">
                Enter the verification token sent to your email
                {email ? ` (${email})` : ''}.
              </p>

              {error && (
                <div role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label htmlFor="token" className="mb-2 block text-sm font-medium">
                    Verification token
                  </label>
                  <input
                    id="token"
                    type="text"
                    required
                    value={token}
                    onChange={(event) => setToken(event.target.value)}
                    placeholder="Paste your verification token"
                    className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 py-3 font-semibold hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? 'Verifying...' : 'Verify email'}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-slate-400">
                Already verified?{' '}
                <Link to="/login" className="font-semibold text-blue-400 hover:text-blue-300">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  )
}