
import { useState } from 'react'

import {
  LayoutDashboard,
  Map,
  ClipboardList,
  Trophy,
  UserRound,
  Bell,
  Flame,
  Code2,
  Menu,
  X,
  LogOut,
  Users,
  ClipboardCheck,
  BookOpen,
  Settings,
  ShieldCheck,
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
import ForgotPasswordPage from './auth/ForgotPasswordPage'
import ResetPasswordPage from './auth/ResetPasswordPage'
import AdminRoute from './auth/AdminRoute'

import AdminDashboardPage from './admin/AdminDashboardPage'
import LandingPage from './pages/LandingPage'

// Participant pages
import Dashboard from './participant/Dashboard'
import Roadmap from './participant/Roadmap'
import Tasks from './participant/Tasks'
import Submissions from './participant/Submissions'
import Leaderboard from './participant/Leaderboard'
import Profile from './participant/Profile'
import ChallengeDetail from './participant/ChallengeDetail'
// --------------------------------------------------
// PARTICIPANT NAVIGATION
// --------------------------------------------------

const navigation = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Challenge Roadmap', path: '/challenge', icon: Map },
  { label: 'My Tasks', path: '/challenge/day/2', icon: ClipboardList },
  { label: 'Submissions', path: '/submissions', icon: ClipboardCheck },
  { label: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  { label: 'My Profile', path: '/profile', icon: UserRound },
]

// --------------------------------------------------
// PARTICIPANT LAYOUT
// --------------------------------------------------

function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const { user, logout } = useAuth()

  const currentPage =
    navigation.find((item) => {
      if (item.path === '/challenge/day/2') {
        return location.pathname.startsWith('/challenge/day')
      }

      return item.path === location.pathname
    })?.label ?? 'Overview'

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

      {/* Sidebar */}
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

            const isChallengeDayLink = item.path === '/challenge/day/2'

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={!isChallengeDayLink}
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

        {/* Streak card */}
        <div className="mt-auto rounded-2xl border border-slate-700 bg-slate-800/50 p-4">
          <Flame className="mb-3 text-orange-400" size={24} />

          <h3 className="font-semibold">Keep your streak!</h3>

          <p className="mt-1 text-xs text-slate-400">
            Practice consistently and make every day count.
          </p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {menuOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="min-h-screen md:ml-64">

        {/* Header */}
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

        {/* Participant pages */}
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

// --------------------------------------------------
// ADMIN NAVIGATION
// --------------------------------------------------

const adminNavigation = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Participants', path: '/admin/participants', icon: Users },
  { label: 'Milestone Reviews', path: '/admin/reviews', icon: ClipboardCheck },
  { label: 'Curriculum', path: '/admin/curriculum', icon: BookOpen },
  { label: 'Leaderboard', path: '/admin/leaderboard', icon: Trophy },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
]

// --------------------------------------------------
// ADMIN LAYOUT
// --------------------------------------------------

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const { user, logout } = useAuth()

  const currentPage =
    adminNavigation.find((item) => item.path === location.pathname)?.label ??
    'Admin Dashboard'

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

      {/* Admin sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0D1525] p-5 transition-transform duration-300 md:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold">Java Challenge</h1>
            <p className="text-xs text-emerald-400">Admin Workspace</p>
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
          Administration
        </p>

        <nav className="space-y-2">
          {adminNavigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    isActive
                      ? 'bg-emerald-600 text-white'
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

        <div className="mt-auto rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <ShieldCheck className="mb-3 text-emerald-400" size={24} />

          <h3 className="font-semibold">Administrator</h3>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            Manage participants, curriculum and challenge activities.
          </p>
        </div>
      </aside>

      {/* Admin mobile overlay */}
      {menuOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Admin main */}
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
                Administration / {currentPage}
              </p>

              <h2 className="font-semibold">{currentPage}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs text-emerald-400">Administrator</p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-bold">
              {user?.fullName?.charAt(0).toUpperCase() ?? 'A'}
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
            Java Intensive Challenge · Administration Workspace
          </footer>
        </div>
      </main>
    </div>
  )
}

// --------------------------------------------------
// ADMIN PLACEHOLDER PAGES
// --------------------------------------------------

function AdminSectionPage({ title }: { title: string }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0D1525] p-6">

      <div className="flex items-center gap-3">
        <ShieldCheck className="text-emerald-400" size={24} />
        <h2 className="text-xl font-bold">{title}</h2>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-400">
        This administration module is prepared for implementation. Its data
        and actions will be connected to the backend in the next development
        stage.
      </p>

      <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
        <p className="text-sm text-emerald-300">
          Admin module structure is active.
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Backend integration is not yet implemented.
        </p>
      </div>
    </section>
  )
}

// --------------------------------------------------
// APPLICATION ROUTES
// --------------------------------------------------

function App() {
  return (
    <Routes>

      {/* Public pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Protected application */}
      <Route element={<ProtectedRoute />}>

        {/* Admin routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>

            <Route index element={<AdminDashboardPage />} />

            <Route
              path="participants"
              element={<AdminSectionPage title="Participant Management" />}
            />

            <Route
              path="reviews"
              element={<AdminSectionPage title="Milestone Reviews" />}
            />

            <Route
              path="curriculum"
              element={<AdminSectionPage title="Curriculum Management" />}
            />

            <Route
              path="leaderboard"
              element={<AdminSectionPage title="Leaderboard Management" />}
            />

            <Route
              path="settings"
              element={<AdminSectionPage title="Platform Settings" />}
            />

          </Route>
        </Route>

        {/* Participant routes */}
        <Route path="/" element={<DashboardLayout />}>

          <Route path="dashboard" element={<Dashboard />} />

          <Route path="challenge" element={<Roadmap />} />
<Route
  path="challenge/original-day/:dayNumber"
  element={<ChallengeDetail />}
/>
          <Route
            path="challenge/day/:dayNumber"
            element={<Tasks />}
          />

          <Route
            path="submissions"
            element={<Submissions />}
          />

          <Route
            path="leaderboard"
            element={<Leaderboard />}
          />

          <Route
            path="profile"
            element={<Profile />}
          />

        </Route>
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  )
}

export default App
