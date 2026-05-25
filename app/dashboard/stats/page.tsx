// app/dashboard/stats/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getLevelFromXp, getRank } from '@/lib/game'

export default async function StatsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session!.user as any).id

  const user = await prisma.user.findUnique({ where: { id: userId } })
  const logs = await prisma.taskLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })

  const totalTasks = logs.length
  const catXp: Record<string, number> = {}
  const dateXp: Record<string, number> = {}
  for (const l of logs) {
    catXp[l.category] = (catXp[l.category] ?? 0) + l.xp
    dateXp[l.date] = (dateXp[l.date] ?? 0) + l.xp
  }

  const lvl = getLevelFromXp(user?.xp ?? 0)
  const rank = getRank(lvl)
  const recentLogs = logs.slice(0, 20)

  const card = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' } as React.CSSProperties

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.5px' }}>Statistics</h1>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>Your full journey breakdown.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 22 }}>
        {[
          { label: 'Total XP', value: (user?.xp ?? 0).toLocaleString() },
          { label: 'Tasks completed', value: totalTasks },
          { label: 'Current level', value: `LVL ${lvl}` },
          { label: 'Rank', value: rank },
          { label: 'Best streak', value: `${user?.bestStreak ?? 0} days` },
          { label: 'Current streak', value: `${user?.streak ?? 0} days` },
        ].map(s => (
          <div key={s.label} style={card}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* XP by category */}
      <div style={{ ...card, marginBottom: 18 }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>📊 XP by category</div>
        {Object.entries(catXp).length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No activity yet.</div>}
        {Object.entries(catXp).sort((a, b) => b[1] - a[1]).map(([cat, xp]) => {
          const maxXp = Math.max(...Object.values(catXp))
          return (
            <div key={cat} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{cat}</span>
                <span style={{ color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace' }}>{xp} XP</span>
              </div>
              <div style={{ height: 6, background: 'var(--surface3)', borderRadius: 100, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${Math.round(xp / maxXp * 100)}%`, background: 'linear-gradient(90deg, var(--accent), var(--cyan))', borderRadius: 100 }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent activity */}
      <div style={card}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>🕒 Recent activity</div>
        {recentLogs.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No tasks completed yet.</div>}
        {recentLogs.map((l, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < recentLogs.length - 1 ? '1px solid var(--border)' : 'none', fontSize: 13 }}>
            <div>
              <div style={{ fontWeight: 500 }}>{l.taskName}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{l.date} · {l.category}</div>
            </div>
            <span style={{ color: 'var(--green)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>+{l.xp} XP</span>
          </div>
        ))}
      </div>
    </div>
  )
}
