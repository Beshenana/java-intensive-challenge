
import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { UserRound, Mail, ShieldCheck, Save } from 'lucide-react'

export default function Profile() {
  const { user, updateProfile } = useAuth()

  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setFullName(user?.fullName ?? '')
  }, [user?.fullName])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = fullName.trim()

    if (trimmedName.length < 2 || trimmedName.length > 150) {
      setMessage('Your name must be between 2 and 150 characters.')
      setMessageType('error')
      return
    }

    if (trimmedName === user?.fullName) {
      setMessage('No changes to save.')
      setMessageType('error')
      return
    }

    try {
      setSaving(true)
      setMessage('')
      setMessageType('')

      await updateProfile(trimmedName)

      setMessage('Your profile has been updated successfully.')
      setMessageType('success')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to update your profile. Please try again.',
      )
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const initials = (user?.fullName ?? 'Participant')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  const hasChanges = fullName.trim() !== (user?.fullName ?? '')

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-blue-400">ACCOUNT SETTINGS</p>
        <h1 className="mt-2 text-3xl font-bold text-white">My profile</h1>
        <p className="mt-2 text-slate-400">
          Manage your participant account information.
        </p>
      </header>

      <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600/20 text-2xl font-bold text-blue-300">
          {initials || 'P'}
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white">
            {user?.fullName ?? 'Participant'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {user?.email ?? 'Email unavailable'}
          </p>
          <span className="mt-3 inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-400">
            {user?.role ?? 'participant'}
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <h2 className="text-xl font-semibold text-white">
          Personal information
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Update your account details below.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <UserRound size={16} /> Full name
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value)
                setMessage('')
                setMessageType('')
              }}
              minLength={2}
              maxLength={150}
              required
              disabled={saving}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-60"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <Mail size={16} /> Email address
            </label>

            <input
              value={user?.email ?? ''}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <ShieldCheck size={16} /> Account status
            </label>

            <input
              value={user?.status ?? 'unknown'}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm capitalize text-slate-500"
            />
          </div>

          {message && (
            <p
              className={`rounded-xl border p-3 text-sm ${
                messageType === 'success'
                  ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300'
                  : 'border-red-500/20 bg-red-500/5 text-red-300'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </section>
    </div>
  )
}
