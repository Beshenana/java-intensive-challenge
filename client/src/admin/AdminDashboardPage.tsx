
import { motion } from 'motion/react'
import {
  Users,
  ClipboardCheck,
  BookOpen,
  Trophy,
  Settings,
  ArrowRight,
  ShieldCheck,
  Clock3,
  Activity,
} from 'lucide-react'
import { NavLink } from 'react-router'
import { useAuth } from '../auth/AuthContext'

const overviewStats = [
  {
    label: 'Total participants',
    value: '—',
    description: 'Registered participants',
    icon: Users,
    color: 'text-blue-400',
    background: 'bg-blue-500/10',
  },
  {
    label: 'Pending reviews',
    value: '—',
    description: 'Require your attention',
    icon: ClipboardCheck,
    color: 'text-amber-400',
    background: 'bg-amber-500/10',
  },
  {
    label: 'Active participants',
    value: '—',
    description: 'Currently participating',
    icon: Activity,
    color: 'text-emerald-400',
    background: 'bg-emerald-500/10',
  },
  {
    label: 'Completed challenges',
    value: '—',
    description: 'Verified completions',
    icon: Trophy,
    color: 'text-purple-400',
    background: 'bg-purple-500/10',
  },
]

const adminSections = [
  {
    title: 'Participants',
    description: 'View participants and manage their accounts.',
    icon: Users,
    path: '/admin/participants',
    color: 'text-blue-400',
  },
  {
    title: 'Milestone Reviews',
    description: 'Review milestone submissions and approve results.',
    icon: ClipboardCheck,
    path: '/admin/reviews',
    color: 'text-amber-400',
  },
  {
    title: 'Curriculum Management',
    description: 'Manage the 90-day challenge curriculum.',
    icon: BookOpen,
    path: '/admin/curriculum',
    color: 'text-emerald-400',
  },
  {
    title: 'Leaderboard',
    description: 'Monitor participant rankings and achievements.',
    icon: Trophy,
    path: '/admin/leaderboard',
    color: 'text-purple-400',
  },
  {
    title: 'Platform Settings',
    description: 'Manage platform configuration.',
    icon: Settings,
    path: '/admin/settings',
    color: 'text-slate-300',
  },
]

export default function AdminDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-[#080D18] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0D1525] px-5 py-5 md:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold">Java Challenge Admin</h1>
              <p className="text-xs text-slate-400">
                Platform administration
              </p>
            </div>
          </div>

          <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300">
            Administrator
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-950 via-[#122747] to-[#0D1525] p-7 md:p-10"
        >
          <span className="text-xs font-semibold tracking-widest text-blue-300">
            ADMINISTRATION WORKSPACE
          </span>

          <h2 className="mt-4 text-3xl font-bold">
            Welcome back, {user?.fullName ?? 'Administrator'}.
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
            Manage participants, review milestone submissions, and monitor
            the Java Intensive Challenge platform.
          </p>
        </motion.section>

        <section>
          <h2 className="text-xl font-bold">Platform overview</h2>
          <p className="mt-1 text-sm text-slate-400">
            Live statistics will appear when the admin API is connected.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {overviewStats.map((stat, index) => {
              const Icon = stat.icon

              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.07 }}
                  className="rounded-2xl border border-slate-800 bg-[#0D1525] p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.background}`}>
                      <Icon size={21} className={stat.color} />
                    </div>
                    <span className="text-2xl font-bold">{stat.value}</span>
                  </div>

                  <h3 className="mt-5 font-semibold">{stat.label}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold">Management workspace</h2>
          <p className="mt-1 text-sm text-slate-400">
            Administration tools and platform management.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {adminSections.map((section, index) => {
              const Icon = section.icon

              return (
                <motion.div
                  key={section.path}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <NavLink
                    to={section.path}
                    className="group flex h-full flex-col rounded-2xl border border-slate-800 bg-[#0D1525] p-6 transition hover:border-blue-500/40 hover:bg-[#111D31]"
                  >
                    <div className="flex items-center justify-between">
                      <Icon size={25} className={section.color} />
                      <ArrowRight
                        size={19}
                        className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-blue-400"
                      />
                    </div>

                    <h3 className="mt-6 font-bold">{section.title}</h3>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {section.description}
                    </p>
                  </NavLink>
                </motion.div>
              )
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6">
          <div className="flex items-center gap-3">
            <Clock3 size={21} className="text-blue-400" />
            <h2 className="font-bold">Platform status</h2>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            The administration interface is connected to the authenticated
            frontend. Statistics and management operations still need their
            backend API integrations.
          </p>
        </section>

        <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
          Java Intensive Challenge · Administration Workspace
        </footer>
      </main>
    </div>
  )
}
