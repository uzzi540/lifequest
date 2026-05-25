// app/api/tasks/route.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { todayString } from '@/lib/game'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id

  const { taskKey, taskName, xp, category, done } = await req.json()
  const today = todayString()

  if (done) {
    // Upsert task log
    await prisma.taskLog.upsert({
      where: { userId_date_taskKey: { userId, date: today, taskKey } },
      create: { userId, date: today, taskKey, taskName, xp, category },
      update: {},
    })

    // Add XP and update streak
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    let newStreak = user.streak
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yStr = yesterday.toISOString().slice(0, 10)

    if (user.lastActiveDate === today) {
      // Already active today, no streak change
    } else if (user.lastActiveDate === yStr) {
      newStreak = user.streak + 1
    } else {
      newStreak = 1
    }

    const newXp = user.xp + xp
    const newBest = Math.max(user.bestStreak, newStreak)

    await prisma.user.update({
      where: { id: userId },
      data: { xp: newXp, streak: newStreak, bestStreak: newBest, lastActiveDate: today },
    })

    return NextResponse.json({ xp: newXp, streak: newStreak })
  } else {
    // Undo task
    const log = await prisma.taskLog.findUnique({
      where: { userId_date_taskKey: { userId, date: today, taskKey } },
    })
    if (log) {
      await prisma.taskLog.delete({
        where: { userId_date_taskKey: { userId, date: today, taskKey } },
      })
      await prisma.user.update({
        where: { id: userId },
        data: { xp: { decrement: xp } },
      })
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    return NextResponse.json({ xp: user?.xp ?? 0, streak: user?.streak ?? 0 })
  }
}
