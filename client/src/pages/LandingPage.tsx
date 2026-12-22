import { motion } from 'motion/react'
import {
  ArrowRight,
  Code2,
  Trophy,
  Target,
  Flame,
  CheckCircle2,
  Lock,
  Terminal,

  Menu,
  X,
  ChevronRight,
  Zap,
  BookOpen,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

const stages = [
  {
    number: '01',
    title: 'Java Foundations',
    description: 'Build a strong foundation in Java syntax, variables, control flow and methods.',
    topics: 'Fundamentals · Logic · Methods',
  },
  {
    number: '02',
    title: 'Object-Oriented Java',
    description: 'Master classes, objects, inheritance, polymorphism and encapsulation.',
    topics: 'OOP · Classes · Inheritance',
  },
  {
    number: '03',
    title: 'Data Structures',
    description: 'Work with arrays, collections, lists, maps and practical algorithms.',
    topics: 'Arrays · Collections · Algorithms',
  },
  {
    number: '04',
    title: 'Advanced Java',
    description: 'Explore exceptions, generics, streams, files and modern Java features.',
    topics: 'Generics · Streams · File I/O',
  },
  {
    number: '05',
    title: 'JavaFX Development',
    description: 'Build desktop applications with JavaFX, FXML and CSS.',
    topics: 'JavaFX · FXML · UI',
  },
  {
    number: '06',
    title: 'Database Development',
    description: 'Connect Java applications to databases using JDBC and SQL.',
    topics: 'SQL · JDBC · Persistence',
  },
  {
    number: '07',
    title: 'Software Engineering',
    description: 'Apply clean code, architecture, design principles and development practices.',
    topics: 'Architecture · Design · Testing',
  },
  {
    number: '08',
    title: 'Application Development',
    description: 'Bring your knowledge together in practical application development.',
    topics: 'Integration · Projects · Debugging',
  },
  {
    number: '09',
    title: 'Final Challenge',
    description: 'Demonstrate your skills through the final capstone and assessment.',
    topics: 'Capstone · Assessment · Achievement',
  },
]

const features = [
  {
    icon: Target,
    title: 'Structured Progress',
    description: 'Move through nine intensive stages with clear milestones and measurable progress.',
  },
  {
    icon: Terminal,
    title: 'Practical Coding',
    description: 'Practice Java programming through daily coding tasks and real development exercises.',
  },
  {
    icon: Trophy,
    title: 'Achievements',
    description: 'Earn points, complete milestones and demonstrate your development progress.',
  },
  {
    icon: Flame,
    title: 'Consistency Tracking',
    description: 'Build your coding habit with activity tracking and practice streaks.',
  },
  {
    icon: Users,
    title: 'Competition',
    description: 'Compare verified performance and follow the participant leaderboard.',
  },
  {
    icon: Lock,
    title: 'Milestone Verification',
    description: 'Submit important milestones for administrator review and evaluation.',
  },
]

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen overflow-hidden bg-[#080D18] text-slate-100">
      {/* NAVIGATION */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#080D18]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Code2 size={23} />
            </div>
            <div>
              <p className="font-bold tracking-tight">Java Challenge</p>
              <p className="text-[10px] tracking-widest text-blue-400">
                INTENSIVE PROGRAM
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#about" className="transition hover:text-white">About</a>
            <a href="#journey" className="transition hover:text-white">Challenge</a>
            <a href="#features" className="transition hover:text-white">Features</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-blue-500"
            >
              Get started <ArrowRight size={16} />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-slate-700 p-2 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-800 bg-[#0D1525] p-5 md:hidden">
            <nav className="flex flex-col gap-4 text-sm text-slate-300">
              <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
              <a href="#journey" onClick={() => setMenuOpen(false)}>Challenge</a>
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <Link to="/login">Sign in</Link>
              <Link
                to="/register"
                className="rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold text-white"
              >
                Join the challenge
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative flex min-h-[760px] items-center px-5 pb-20 pt-36 md:min-h-[850px] md:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(37,99,235,0.18),transparent_45%)]" />
        <div className="absolute right-[-100px] top-32 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-300">
              <Zap size={14} />
              THE JAVA DEVELOPER JOURNEY
            </div>

            <h1 className="max-w-3xl text-5xl font-bold leading-[1.12] tracking-tight md:text-7xl">
              Your journey to
              <span className="block text-blue-500">Java mastery</span>
              starts here.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 md:text-lg">
              Commit to 90 days of consistent practice. Solve coding challenges,
              build practical projects, track your progress and prove what you
              can do with Java.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold shadow-lg shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500"
              >
                Start your journey <ArrowRight size={18} />
              </Link>

              <a
                href="#journey"
                className="flex items-center gap-2 rounded-xl border border-slate-700 px-7 py-4 text-sm font-semibold transition hover:border-blue-500"
              >
                Explore challenge
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-slate-800 pt-8">
              <div>
                <p className="text-2xl font-bold">90</p>
                <p className="mt-1 text-xs text-slate-500">Challenge days</p>
              </div>
              <div>
                <p className="text-2xl font-bold">9</p>
                <p className="mt-1 text-xs text-slate-500">Intensive stages</p>
              </div>
              <div>
                <p className="text-2xl font-bold">1</p>
                <p className="mt-1 text-xs text-slate-500">Final capstone</p>
              </div>
            </div>
          </motion.div>

          {/* CODE VISUAL */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute -inset-8 rounded-full bg-blue-600/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-[#0D1525] shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs text-slate-500">Main.java</span>
                <Code2 size={18} className="text-blue-400" />
              </div>

              <div className="space-y-4 p-6 font-mono text-xs leading-7 md:p-8 md:text-sm">
                <p className="text-purple-400">public class <span className="text-yellow-300">DeveloperJourney</span> {'{'}</p>
                <p className="pl-5 text-purple-400">public static void <span className="text-blue-300">main</span>(String[] args) {'{'}</p>
                <p className="pl-10 text-slate-400">// Day 1: Start building your future</p>
                <p className="pl-10 text-purple-400">String <span className="text-blue-300">goal</span> = <span className="text-emerald-300">"Become a Java Developer"</span>;</p>
                <p className="pl-10 text-purple-400">int <span className="text-blue-300">days</span> = <span className="text-orange-300">90</span>;</p>
                <p className="pl-10 text-purple-400">boolean <span className="text-blue-300">keepLearning</span> = <span className="text-orange-300">true</span>;</p>
                <p className="pl-10 text-slate-400">// Practice. Build. Repeat.</p>
                <p className="pl-10 text-blue-300">System.out.println(<span className="text-emerald-300">"Let's code!"</span>);</p>
                <p className="pl-5 text-purple-400">{'}'}</p>
                <p className="text-purple-400">{'}'}</p>
                <div className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-3 text-emerald-400">
                  <CheckCircle2 size={16} />
                  <span>Process finished with exit code 0</span>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-8 -left-6 hidden rounded-xl border border-slate-700 bg-[#111C30] p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                  <Trophy size={22} />
                </div>
                <div>
                  <p className="text-sm font-bold">Keep progressing</p>
                  <p className="text-xs text-slate-400">Every task counts.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="border-y border-slate-800 bg-[#0B1220] px-5 py-24 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-blue-400">ABOUT THE CHALLENGE</p>
            <h2 className="mt-5 text-3xl font-bold leading-tight md:text-5xl">
              More than learning Java.
              <span className="block text-slate-500">Building real skills.</span>
            </h2>
          </div>
          <div>
            <p className="text-base leading-8 text-slate-400">
              The Java Intensive Challenge is a structured programming journey
              designed to encourage consistent practice, problem-solving and
              practical development. It combines daily tasks, intensive stages,
              milestones and a final capstone into one progress-tracking platform.
            </p>
            <div className="mt-7 flex items-center gap-3 text-sm font-semibold text-blue-400">
              <CheckCircle2 size={18} />
              Learn by doing. Improve by practicing.
            </div>
          </div>
        </div>
      </section>

      {/* JOURNEY */}
      <section id="journey" className="px-5 py-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-blue-400">THE ROADMAP</p>
              <h2 className="mt-4 text-3xl font-bold md:text-5xl">Nine stages. One journey.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
                Progress through the challenge in structured intensive stages,
                developing your Java knowledge and practical coding ability.
              </p>
            </div>
            <Link
              to="/register"
              className="flex w-fit items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              Join the challenge <ChevronRight size={18} />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {stages.map((stage, index) => (
              <motion.div
                key={stage.number}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="group rounded-2xl border border-slate-800 bg-[#0D1525] p-6 transition hover:-translate-y-1 hover:border-blue-500/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-blue-500">{stage.number}</span>
                  <BookOpen size={19} className="text-slate-600 transition group-hover:text-blue-400" />
                </div>
                <h3 className="mt-7 text-lg font-bold">{stage.title}</h3>
                <p className="mt-3 min-h-20 text-sm leading-7 text-slate-400">
                  {stage.description}
                </p>
                <div className="mt-5 border-t border-slate-800 pt-4 text-xs text-blue-300">
                  {stage.topics}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-[#0B1220] px-5 py-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-blue-400">THE PLATFORM</p>
            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Everything in one place.
            </h2>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              Track your journey, manage your tasks and measure your achievements
              through a dedicated challenge workspace.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-2xl border border-slate-800 bg-[#0D1525] p-7"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                    <Icon size={23} />
                  </div>
                  <h3 className="text-lg font-bold">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-24 md:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-950 via-[#122747] to-[#0D1525] px-7 py-16 text-center md:px-16">
          <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-blue-500/20 blur-[100px]" />
          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500">
              <Code2 size={29} />
            </div>
            <h2 className="mx-auto mt-7 max-w-2xl text-3xl font-bold md:text-5xl">
              Your next line of code could change your future.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-300">
              Start your Java journey, stay consistent and turn your programming
              goals into practical achievements.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold transition hover:bg-blue-500"
            >
              Join the challenge <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-[#070B13] px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Code2 size={22} />
            </div>
            <div>
              <p className="font-bold">Java Intensive Challenge</p>
              <p className="text-xs text-slate-500">Learn. Practice. Build.</p>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Java Intensive Challenge. All rights reserved.
          </p>

          <div className="flex gap-5 text-sm text-slate-400">
            <Link to="/login" className="hover:text-white">Sign in</Link>
            <Link to="/register" className="hover:text-white">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
