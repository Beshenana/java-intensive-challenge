
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  LockKeyhole,
} from 'lucide-react'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitted(true)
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
          {submitted ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
                <CheckCircle2 size={30} className="text-emerald-400" />
              </div>

              <h2 className="mt-5 text-2xl font-bold">Password updated</h2>
              <p className="mt-3 text-sm text-slate-400">
                Your password has been updated successfully.
              </p>

              <Link
                to="/login"
                className="mt-7 block w-full rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500"
              >
                Continue to sign in
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold">Create new password</h2>
              <p className="mt-2 text-sm text-slate-400">
                Choose a strong password for your account.
              </p>

              {error && (
                <div role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label htmlFor="password" className="mb-2 block text-sm font-medium">
                    New password
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#080D18] px-3 focus-within:border-blue-500">
                    <LockKeyhole size={18} className="text-slate-500" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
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

                <div>
                  <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium">
                    Confirm new password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your password again"
                    className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-4 py-3 text-sm outline-none placeholder:text-slate-600 focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500"
                >
                  Reset password
                </button>
              </form>
            </>
          )}

          {!submitted && (
            <Link
              to="/login"
              className="mt-7 flex items-center justify-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to sign in
            </Link>
          )}
        </section>
      </div>
    </main>
  )
}
