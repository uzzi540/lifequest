'use client'
import { useState, useCallback } from 'react'
import {
  CATEGORIES, BOSS_TASKS, getLevelFromXp, getXpProgress, getRank,
  getNextReward, REWARDS
} from '@/lib/game'

type Log = { name: string; xp: number; date: string; category: string }
type BossProg = { taskIndex: number; done: boolean }

interface Props {
  initialXp: number
  initialStreak: number
  initialBestStreak: number
  todayLogs: string[]
  bossProgress: BossProg[]
  recentLogs: Log[]
}

function S(style: React.CSSProperties): React.CSSProperties { return style }

export function Dashboard({ initialXp, initialStreak, initialBestStreak, todayLogs, bossProgress, recentLogs }: Props) {
  const [xp, setXp] = useState(initialXp)
  const [streak, setStreak] = useState(initialStreak)
  const [doneTasks, setDoneTasks] = useState<Set<string>>(new Set(todayLogs))
  const [bossDone, setBossDone] = useState<Map<number, boolean>>(
    new Map(bossProgress.map(b => [b.taskIndex, b.done]))
  )
  const [logs, setLogs] = useState<Log[]>(recentLogs)
  const [popup, setPopup] = useState('')

  const showPopup = (msg: string) => {
    setPopup(msg)
    setTimeout(() => setPopup(''), 1600)
  }

  const toggleTask = useCallback(async (taskKey: string, taskName: string, taskXp: number, category: string) => {
    const wasDone = doneTasks.has(taskKey)
    const newDone = new Set(doneTasks)
    if (wasDone) newDone.delete(taskKey)
    else newDone.add(taskKey)
    setDoneTasks(newDone)

    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskKey, taskName, xp: taskXp, category, done: !wasDone }),
    })
    const data = await res.json()
    setXp(data.xp)
    setStreak(data.streak)
    if (!wasDone) {
      showPopup(`+${taskXp} XP`)
      setLogs(l => [{ name: taskName, xp: taskXp, date: 'Today', category }, ...l.slice(0, 19)])
    }
  }, [doneTasks])

  const toggleBoss = useCallback(async (taskIndex: number) => {
    const wasDone = bossDone.get(taskIndex) ?? false
    const newMap = new Map(bossDone)
    newMap.set(taskIndex, !wasDone)
    setBossDone(newMap)

    const res = await fetch('/api/tasks/boss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskIndex, done: !wasDone }),
    })
    const data = await res.json()
    setXp(data.xp)
    if (!wasDone) showPopup(`+${BOSS_TASKS[taskIndex].xp} XP`)
  }, [bossDone])

  const { lvl, pct, nextCeil } = getXpProgress(xp)
  const rank = getRank(lvl)
  const nextReward = getNextReward(lvl)
  const totalTasks = CATEGORIES.reduce((s, c) => s + c.tasks.length, 0)
  const doneCount = doneTasks.size
  const bossDoneCount = Array.from(bossDone.values()).filter(Boolean).length
  const todayXp = logs.filter(l => l.date === 'Today').reduce((s, l) => s + l.xp, 0)

  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
  const todayDayIdx = (new Date().getDay() + 6) % 7

  const card = S({ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' })

  return (
    <div>
      {/* XP popup */}
      {popup && (
        <div style={{ position: 'fixed', top: 24, right: 32, background: 'rgba(52,211,153,0.15)', border: '1px solid var(--green)', borderRadius: 8, padding: '8px 16px', color: 'var(--green)', fontWeight: 700, fontSize: 16, zIndex: 999, fontFamily: 'JetBrains Mono, monospace', pointerEvents: 'none' }}>
          {popup}
        </div>
      )}

      <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.5px' }}>Dashboard</h1>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>
        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} — keep pushing.
      </p>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 18 }}>
        {[
          { label: '🔥 Streak', value: `${streak} days`, sub: `Best: ${Math.max(initialBestStreak, streak)} days` },
          { label: '⭐ Total XP', value: xp.toLocaleString(), sub: `Today: +${todayXp} XP` },
          { label: '✅ Done today', value: `${doneCount} / ${totalTasks}`, sub: `${Math.round(doneCount / totalTasks * 100)}% complete` },
        ].map(s => (
          <div key={s.label} style={card}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* XP bar */}
      <div style={{ ...card, marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>Level {lvl} <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 400 }}>{rank}</span></div>
          </div>
          <div style={{ background: 'var(--accent)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20 }}>LVL {lvl}</div>
        </div>
        <div style={{ height: 10, background: 'var(--surface3)', borderRadius: 100, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, var(--accent), var(--cyan))', borderRadius: 100, transition: 'width 0.5s ease' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace' }}>
          <span>{xp.toLocaleString()} XP</span>
          <span>{nextCeil.toLocaleString()} XP to level {lvl + 1}</span>
        </div>
      </div>

      {/* Weekly dots */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
        <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500, marginRight: 4 }}>📅 This week</span>
        {days.map((d, i) => {
          const cls = i < todayDayIdx ? 'done' : i === todayDayIdx ? 'today' : 'future'
          const colors: Record<string, { bg: string; border: string; color: string }> = {
            done: { bg: 'rgba(52,211,153,0.15)', border: 'var(--green)', color: 'var(--green)' },
            today: { bg: 'rgba(124,110,245,0.15)', border: 'var(--accent)', color: 'var(--accent)' },
            future: { bg: 'var(--surface2)', border: 'var(--border2)', color: 'var(--muted)' },
          }
          const c = colors[cls]
          return (
            <div key={d} style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, border: `2px solid ${c.border}`, background: c.bg, color: c.color }}>
              {d}
            </div>
          )
        })}
      </div>

      {/* Categories grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 }}>
        {CATEGORIES.map(cat => {
          const catDone = cat.tasks.filter(t => doneTasks.has(t.key)).length
          return (
            <div key={cat.id} style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, background: `${cat.color}22` }}>
                  {cat.icon}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{cat.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{catDone}/{cat.tasks.length} done</div>
                </div>
              </div>
              {cat.tasks.map((t, i) => {
                const done = doneTasks.has(t.key)
                return (
                  <div
                    key={t.key}
                    onClick={() => toggleTask(t.key, t.name, t.xp, cat.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < cat.tasks.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', userSelect: 'none' }}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${done ? 'var(--accent)' : 'var(--border2)'}`, background: done ? 'var(--accent)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                      {done && <span style={{ fontSize: 10, color: '#fff', fontWeight: 700 }}>✓</span>}
                    </div>
                    <div style={{ flex: 1, fontSize: 13, fontWeight: 500, color: done ? 'var(--muted)' : 'var(--text)', textDecoration: done ? 'line-through' : 'none' }}>{t.name}</div>
                    <div style={{ fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', background: 'var(--surface2)', border: `1px solid ${done ? 'rgba(52,211,153,0.3)' : 'var(--border2)'}`, borderRadius: 20, padding: '2px 8px', color: done ? 'var(--green)' : 'var(--accent)', flexShrink: 0 }}>+{t.xp}</div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Boss card */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>⚔️ Weekly boss</div>
            <span style={{ background: 'rgba(251,191,36,0.15)', color: 'var(--amber)', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20, fontFamily: 'JetBrains Mono, monospace' }}>+200 XP</span>
          </div>
          {BOSS_TASKS.map((b, i) => {
            const done = bossDone.get(i) ?? false
            return (
              <div
                key={i}
                onClick={() => toggleBoss(i)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', fontSize: 13, color: done ? 'var(--text)' : 'var(--muted)', borderBottom: i < BOSS_TASKS.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}
              >
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: done ? 'var(--green)' : 'var(--border2)', flexShrink: 0 }} />
                <span style={{ textDecoration: done ? 'line-through' : 'none' }}>{b.name}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--amber)', fontFamily: 'JetBrains Mono, monospace' }}>+{b.xp}</span>
              </div>
            )
          })}
          <div style={{ marginTop: 14 }}>
            <div style={{ height: 4, background: 'var(--surface3)', borderRadius: 100, overflow: 'hidden', margin: '6px 0' }}>
              <div style={{ height: '100%', width: `${Math.round(bossDoneCount / BOSS_TASKS.length * 100)}%`, background: 'linear-gradient(90deg, var(--amber), var(--pink))', borderRadius: 100, transition: 'width 0.4s' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              <span>{bossDoneCount} / {BOSS_TASKS.length} tasks</span>
              <span>{Math.round(bossDoneCount / BOSS_TASKS.length * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Reward card */}
        <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>🎁 Next reward</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{nextReward.label}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Reach Level {nextReward.level} to unlock</div>
          </div>
          <div>
            <div style={{ height: 6, background: 'var(--surface3)', borderRadius: 100, overflow: 'hidden', marginTop: 4 }}>
              <div style={{ height: '100%', width: `${Math.min(100, Math.round(lvl / nextReward.level * 100))}%`, background: 'linear-gradient(90deg, var(--accent), var(--pink))', borderRadius: 100 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', marginTop: 6, fontFamily: 'JetBrains Mono, monospace' }}>
              <span>LVL {lvl}</span>
              <span>LVL {nextReward.level}</span>
            </div>
          </div>
          <div style={{ marginTop: 4 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>All rewards</div>
            {REWARDS.map(r => (
              <div key={r.level} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0', color: lvl >= r.level ? 'var(--green)' : 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
                <span>{r.label}</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{lvl >= r.level ? '✓' : `LVL ${r.level}`}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
