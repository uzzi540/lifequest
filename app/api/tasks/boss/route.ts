// app/api/tasks/boss/route.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { getWeekKey, BOSS_TASKS } from '@/lib/game'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id

  const { taskIndex, done } = await req.json()
  const weekKey = getWeekKey()

  await prisma.bossProgress.upsert({
    where: { userId_weekKey_taskIndex: { userId, weekKey, taskIndex } },
    create: { userId, weekKey, taskIndex, done },
    update: { done },
  })

  if (done) {
    const bossXp = BOSS_TASKS[taskIndex]?.xp ?? 60
    await prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: bossXp } },
    })
  } else {
    const bossXp = BOSS_TASKS[taskIndex]?.xp ?? 60
    await prisma.user.update({
      where: { id: userId },
      data: { xp: { decrement: bossXp } },
    })
  }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  return NextResponse.json({ xp: user?.xp ?? 0 })
}
