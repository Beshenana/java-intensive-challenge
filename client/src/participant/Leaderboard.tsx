import { Medal, Trophy, TrendingUp } from 'lucide-react'

const demoParticipants = [
  { rank: 1, name: 'Participant A', points: 920, completed: 9 },
  { rank: 2, name: 'Participant B', points: 850, completed: 8 },
  { rank: 3, name: 'Participant C', points: 780, completed: 7 },
  { rank: 4, name: 'Participant D', points: 650, completed: 6 },
  { rank: 5, name: 'Participant E', points: 590, completed: 5 },
]

export default function Leaderboard() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-blue-400">COMMUNITY</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Leaderboard</h1>
        <p className="mt-2 text-slate-400">
          Follow participant progress and celebrate achievement.
        </p>
      </header>

      <section className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-slate-900 p-6">
        <Trophy className="h-9 w-9 text-amber-400" />
        <h2 className="mt-4 text-xl font-bold text-white">Consistency builds mastery</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
          Complete your tasks, submit milestone projects, and keep progressing through the challenge.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="font-semibold text-white">Top participants</h2>
            <p className="mt-1 text-xs text-slate-500">Illustrative leaderboard</p>
          </div>
          <TrendingUp className="text-emerald-400" />
        </div>

        <div className="divide-y divide-white/5">
          {demoParticipants.map((participant) => (
            <div key={participant.rank} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  participant.rank === 1
                    ? 'bg-amber-500/10 text-amber-400'
                    : participant.rank === 2
                      ? 'bg-slate-400/10 text-slate-300'
                      : participant.rank === 3
                        ? 'bg-orange-500/10 text-orange-400'
                        : 'bg-slate-800 text-slate-400'
                }`}>
                  {participant.rank <= 3 ? <Medal size={20} /> : `#${participant.rank}`}
                </div>
                <div>
                  <p className="font-semibold text-white">{participant.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {participant.completed} intensive days completed
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-white">{participant.points.toLocaleString()}</p>
                <p className="text-xs text-slate-500">Demo points</p>
              </div>
            </div>
          ))}
        </div>
        <p className="border-t border-white/10 p-4 text-xs text-amber-400">
          These are sample entries, not real participant rankings. Live rankings will use verified server data.
        </p>
      </section>
    </div>
  )
}