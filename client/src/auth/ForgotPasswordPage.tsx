
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Code2, Mail, Send, CheckCircle2 } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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

              <h2 className="mt-5 text-2xl font-bold">Check your email</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                If an account exists for <strong className="text-slate-200">{email}</strong>,
                password reset instructions will be sent to it.
              </p>

              <button
                onClick={() => setSubmitted(false)}
                className="mt-7 text-sm font-semibold text-blue-400 hover:text-blue-300"
              >
                Try another email
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                <Mail size={24} className="text-blue-400" />
              </div>

              <h2 className="text-2xl font-bold">Forgot your password?</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                No worries. Enter your registered email address and we'll help
                you reset your password.
              </p>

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

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500"
                >
                  <Send size={17} />
                  Send reset instructions
                </button>
              </form>
            </>
          )}

          <Link
            to="/login"
            className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </section>
      </div>
    </main>
  )
}
