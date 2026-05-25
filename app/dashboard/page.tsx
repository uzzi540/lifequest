// app/dashboard/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { todayString, getWeekKey } from '@/lib/game'
import { Dashboard } from '@/components/Dashboard'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = (session!.user as any).id

  const user = await prisma.user.findUnique({ where: { id: userId } })
  const today = todayString()
  const weekKey = getWeekKey()

  const todayLogs = await prisma.taskLog.findMany({ where: { userId, date: today } })
  const bossProgress = await prisma.bossProgress.findMany({ where: { userId, weekKey } })
  const recentLogs = await prisma.taskLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  return (
    <Dashboard
      initialXp={user?.xp ?? 0}
      initialStreak={user?.streak ?? 0}
      initialBestStreak={user?.bestStreak ?? 0}
      todayLogs={todayLogs.map(l => l.taskKey)}
      bossProgress={bossProgress.map(b => ({ taskIndex: b.taskIndex, done: b.done }))}
      recentLogs={recentLogs.map(l => ({ name: l.taskName, xp: l.xp, date: l.date, category: l.category }))}
    />
  )
}
