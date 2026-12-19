
import { useState } from 'react'
import { motion } from 'motion/react'
import {
  LayoutDashboard,
  Map,
  ClipboardList,
  Trophy,
  UserRound,
  Bell,
  Flame,
  CheckCircle2,
  Lock,
  ArrowRight,
  Code2,
  Menu,
  X,
  LogOut,
} from 'lucide-react'

import {
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router'

import { useAuth } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import LoginPage from './auth/LoginPage'
import RegisterPage from './auth/RegisterPage'
import VerifyEmailPage from './auth/VerifyEmailPage'

const days = [
  { day: 1, title: 'Intensive Day 1', status: 'completed' },
  { day: 2, title: 'Intensive Day 2', status: 'active' },
  { day: 3, title: 'Intensive Day 3', status: 'locked' },
  { day: 4, title: 'Intensive Day 4', status: 'locked' },
  { day: 5, title: 'Intensive Day 5', status: 'locked' },
  { day: 6, title: 'Intensive Day 6', status: 'locked' },
  { day: 7, title: 'Intensive Day 7', status: 'locked' },
  { day: 8, title: 'Intensive Day 8', status: 'locked' },
  { day: 9, title: 'Intensive Day 9', status: 'locked' },
]

const navigation = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Challenge Roadmap', path: '/challenge', icon: Map },
  { label: 'My Tasks', path: '/challenge/day/1', icon: ClipboardList },
  { label: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  { label: 'My Profile', path: '/profile', icon: UserRound },
]

function Dashboard() {
  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-950 via-[#122747] to-[#0D1525] p-7 md:p-10"
      >
        <div className="relative z-10 max-w-2xl">
          <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1 text-xs text-blue-300">
            YOUR CODING JOURNEY STARTS HERE
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
            Build skills. Write code.
            <span className="block text-blue-400">
              Become a Java developer.
            </span>
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
            Nine intensive days of coding, problem-solving and practical Java
            development. Your next milestone is waiting.
          </p>

          <NavLink
            to="/challenge"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            Explore challenge <ArrowRight size={17} />
          </NavLink>
        </div>

        <Code2 className="absolute -right-8 -bottom-12 h-64 w-64 text-blue-400/10" />
      </motion.section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Overall progress',
            value: '32%',
            icon: LayoutDashboard,
            color: 'text-blue-400',
          },
          {
            label: 'Completed days',
            value: '2 / 9',
            icon: CheckCircle2,
            color: 'text-emerald-400',
          },
          {
            label: 'Current streak',
            value: '5 days',
            icon: Flame,
            color: 'text-orange-400',
          },
          {
            label: 'Total points',
            value: '120',
            icon: Trophy,
            color: 'text-yellow-400',
          },
        ].map((stat, index) => {
          const Icon = stat.icon

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-2xl border border-slate-800 bg-[#0D1525] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{stat.label}</p>
                <Icon size={20} className={stat.color} />
              </div>

              <p className="mt-4 text-3xl font-bold">{stat.value}</p>
            </motion.div>
          )
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Challenge roadmap</h3>
              <p className="mt-1 text-sm text-slate-400">
                Your nine intensive days
              </p>
            </div>

            <Map className="text-blue-400" />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {days.map((day, index) => (
              <motion.div
                key={day.day}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.04 }}
                className={`rounded-xl border p-4 ${
                  day.status === 'active'
                    ? 'border-blue-500 bg-blue-500/10'
                    : day.status === 'completed'
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-slate-800 bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    DAY {day.day}
                  </span>

                  {day.status === 'completed' ? (
                    <CheckCircle2 size={18} className="text-emerald-400" />
                  ) : day.status === 'active' ? (
                    <ArrowRight size={18} className="text-blue-400" />
                  ) : (
                    <Lock size={16} className="text-slate-500" />
                  )}
                </div>

                <h4 className="mt-4 min-h-10 text-sm font-semibold">
                  {day.title}
                </h4>

                <p className="mt-3 text-xs capitalize text-slate-400">
                  {day.status}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6">
          <h3 className="text-lg font-bold">Continue learning</h3>
          <p className="mt-1 text-sm text-slate-400">
            Your current challenge
          </p>

          <div className="mt-6 rounded-xl bg-blue-500/10 p-4">
            <span className="text-xs font-semibold text-blue-400">
              INTENSIVE DAY 2
            </span>

            <h4 className="mt-3 text-lg font-bold">Your next challenge</h4>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Continue working through your Java tasks and track your progress.
            </p>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-700">
              <div className="h-full w-2/5 rounded-full bg-blue-500" />
            </div>

            <p className="mt-2 text-xs text-slate-400">40% completed</p>
          </div>

          <NavLink
            to="/challenge/day/1"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            Continue challenge <ArrowRight size={17} />
          </NavLink>
        </div>
      </section>
    </>
  )
}

function Roadmap() {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6">
      <h2 className="text-xl font-bold">Your 9-Day Challenge</h2>

      <p className="mt-2 text-sm text-slate-400">
        Explore the intensive challenge roadmap.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => (
          <div
            key={day.day}
            className="rounded-xl border border-slate-700 p-5"
          >
            <p className="text-xs text-blue-400">
              INTENSIVE DAY {day.day}
            </p>

            <h3 className="mt-3 font-semibold">{day.title}</h3>

            <p className="mt-2 text-sm capitalize text-slate-400">
              {day.status}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Tasks() {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6">
      <h2 className="text-xl font-bold">My Tasks</h2>

      <p className="mt-2 text-sm text-slate-400">
        Your individual TODOs will appear here.
      </p>

      <p className="mt-6 rounded-xl bg-blue-500/10 p-4 text-sm text-blue-300">
        Task tracking will be connected to the official Java curriculum in a
        later step.
      </p>
    </section>
  )
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6">
      <h2 className="text-xl font-bold">{title}</h2>

      <p className="mt-3 text-sm text-slate-400">
        This section is ready for its next development stage.
      </p>
    </section>
  )
}

function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const currentPage =
    navigation.find((item) =>
      item.path === '/challenge/day/1'
        ? location.pathname.startsWith('/challenge/day')
        : item.path === '/challenge'
          ? location.pathname === '/challenge'
          : item.path === location.pathname,
    )?.label ?? 'Overview'

  async function handleLogout() {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <div className="min-h-screen bg-[#080D18] text-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0D1525] p-5 transition-transform duration-300 md:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
            <Code2 size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold">Java Challenge</h1>
            <p className="text-xs text-slate-400">
              9-Day Intensive Program
            </p>
          </div>

          <button
            className="ml-auto md:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/challenge'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-slate-700 bg-slate-800/50 p-4">
          <Flame className="mb-3 text-orange-400" size={24} />

          <h3 className="font-semibold">Keep your streak!</h3>

          <p className="mt-1 text-xs text-slate-400">
            Practice consistently and make every day count.
          </p>
        </div>
      </aside>

      {menuOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="min-h-screen md:ml-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-[#080D18]/90 px-5 py-4 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm text-slate-400">
                Workspace / {currentPage}
              </p>

              <h2 className="font-semibold">{currentPage}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Notifications"
              className="rounded-xl border border-slate-700 p-2 text-slate-400 hover:text-white"
            >
              <Bell size={19} />
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs capitalize text-slate-400">
                {user?.role}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-bold">
              {user?.fullName?.charAt(0).toUpperCase() ?? 'U'}
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-xl border border-slate-700 p-2 text-slate-400 transition hover:border-red-500 hover:text-red-400"
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">
          <Outlet />

          <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
            Java Intensive Challenge · Learn by building, grow by practicing.
          </footer>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <Routes>
      {/* Public authentication pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Protected application */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardLayout />}>
          <Route
            index
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="challenge" element={<Roadmap />} />
          <Route path="challenge/day/:dayNumber" element={<Tasks />} />

          <Route
            path="submissions"
            element={<PlaceholderPage title="My Submissions" />}
          />

          <Route
            path="leaderboard"
            element={<PlaceholderPage title="Leaderboard" />}
          />

          <Route
            path="profile"
            element={<PlaceholderPage title="My Profile" />}
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
