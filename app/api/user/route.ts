// app/api/user/route.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { todayString, getWeekKey } from '@/lib/game'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const today = todayString()
  const weekKey = getWeekKey()

  // Get today's completed tasks
  const todayLogs = await prisma.taskLog.findMany({
    where: { userId, date: today },
  })

  // Get this week's boss progress
  const bossProgress = await prisma.bossProgress.findMany({
    where: { userId, weekKey },
  })

  // Compute streak — check if last active was yesterday or today
  let { streak, bestStreak, lastActiveDate } = user
  if (lastActiveDate && lastActiveDate !== today) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yStr = yesterday.toISOString().slice(0, 10)
    if (lastActiveDate !== yStr) {
      // streak broken
      streak = 0
    }
  }

  return NextResponse.json({
    xp: user.xp,
    streak,
    bestStreak,
    name: user.name,
    todayLogs,
    bossProgress,
    weekKey,
    today,
  })
}
