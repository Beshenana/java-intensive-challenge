
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Code2, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { useAuth } from './AuthContext'
import { ApiError } from '../lib/api'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const destination =
    (location.state as { from?: { pathname?: string } } | null)
      ?.from?.pathname ?? '/dashboard'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
    const loggedInUser = await login(email, password)

if (loggedInUser.role === 'admin') {
  navigate('/admin', { replace: true })
} else {
  navigate(destination, { replace: true })
}
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Please try again.',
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
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to continue your Java coding journey.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email address
              </label>
              <div className="flex items-center rounded-xl border border-slate-700 bg-[#080D18] px-3 focus-within:border-blue-500">
                <Mail size={18} className="text-slate-500" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent px-3 py-3 text-sm outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium">
                Password
              </label>
              <div className="flex items-center rounded-xl border border-slate-700 bg-[#080D18] px-3 focus-within:border-blue-500">
                <LockKeyhole size={18} className="text-slate-500" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent px-3 py-3 text-sm outline-none placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
            <div className="flex justify-end">
  <Link
    to="/forgot-password"
    className="text-sm font-medium text-blue-400 hover:text-blue-300"
  >
    Forgot password?
  </Link>
</div>
          </form>

          <p className="mt-7 text-center text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-blue-400 hover:text-blue-300">
              Create account
            </Link>
          </p>
        </section>

        <p className="mt-6 text-center text-xs text-slate-600">
          Java Intensive Challenge · Learn by building.
        </p>
      </div>
    </main>
  )
}
