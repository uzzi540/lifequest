// lib/game.ts

export const LEVELS = [
  0,100,150,225,315,420,560,735,960,1240,
  1590,2040,2600,3300,4150,5200,6500,8100,10000,12500,
  15500,19000,23000,28000,34000,41000,50000,61000,74000,90000,
  110000,
]

export const RANKS = [
  'Newbie','Beginner','Apprentice','Student','Journeyman',
  'Skilled','Expert','Elite','Master','Grand Master','Legend',
]

export function getLevelFromXp(xp: number) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i]) return i + 1
  }
  return 1
}

export function getXpForLevel(lvl: number) {
  return LEVELS[Math.min(lvl, LEVELS.length - 1)] ?? LEVELS[LEVELS.length - 1]
}

export function getRank(lvl: number) {
  return RANKS[Math.min(Math.floor((lvl - 1) / 2), RANKS.length - 1)]
}

export function getXpProgress(xp: number) {
  const lvl = getLevelFromXp(xp)
  const curFloor = getXpForLevel(lvl - 1)
  const nextCeil = getXpForLevel(lvl)
  const pct = Math.min(100, ((xp - curFloor) / (nextCeil - curFloor)) * 100)
  return { lvl, pct: Math.round(pct), curFloor, nextCeil }
}

export const CATEGORIES = [
  {
    id: 'cyber',
    name: 'Cybersecurity',
    icon: '🛡️',
    color: '#60a5fa',
    tasks: [
      { key: 'cyber_0', name: 'Read 10 pages about cybersecurity', xp: 10 },
      { key: 'cyber_1', name: '1 hour TryHackMe / HTB room', xp: 60 },
      { key: 'cyber_2', name: 'Practice Linux commands', xp: 25 },
      { key: 'cyber_3', name: 'Watch 1 networking video', xp: 15 },
      { key: 'cyber_4', name: 'Read CVEs / security news', xp: 10 },
    ],
  },
  {
    id: 'health',
    name: 'Physical Health',
    icon: '🏃',
    color: '#34d399',
    tasks: [
      { key: 'health_0', name: 'Workout / gym session', xp: 50 },
      { key: 'health_1', name: 'Drink enough water today', xp: 10 },
      { key: 'health_2', name: 'Sleep before 23:00', xp: 20 },
      { key: 'health_3', name: 'Morning stretch / warmup', xp: 15 },
    ],
  },
  {
    id: 'religion',
    name: 'Religion & Spirit',
    icon: '🌙',
    color: '#fbbf24',
    tasks: [
      { key: 'religion_0', name: 'Pray all 5 prayers', xp: 50 },
      { key: 'religion_1', name: 'Read Quran (15+ min)', xp: 25 },
      { key: 'religion_2', name: 'Morning / evening adhkar', xp: 20 },
    ],
  },
  {
    id: 'education',
    name: 'Education',
    icon: '📚',
    color: '#22d3ee',
    tasks: [
      { key: 'edu_0', name: 'Read 20+ pages of a book', xp: 20 },
      { key: 'edu_1', name: '30 min English practice', xp: 20 },
      { key: 'edu_2', name: 'Watch an educational documentary', xp: 15 },
      { key: 'edu_3', name: 'Write a summary / notes', xp: 25 },
    ],
  },
  {
    id: 'discipline',
    name: 'Discipline & Life',
    icon: '⚡',
    color: '#f472b6',
    tasks: [
      { key: 'disc_0', name: 'No useless scrolling today', xp: 25 },
      { key: 'disc_1', name: 'Wake up on time', xp: 20 },
      { key: 'disc_2', name: 'Clean / organize room', xp: 15 },
      { key: 'disc_3', name: 'Plan tomorrow night', xp: 10 },
    ],
  },
]

export const BOSS_TASKS = [
  { name: 'Finish 1 TryHackMe room', xp: 80 },
  { name: 'Read a full cybersecurity paper', xp: 60 },
  { name: 'Complete a mini project or script', xp: 60 },
]

export const REWARDS = [
  { level: 10, label: 'Buy something small 🎁' },
  { level: 20, label: 'Gaming night 🎮' },
  { level: 30, label: 'Day trip / travel ✈️' },
  { level: 50, label: 'Major reward 🏆' },
  { level: 100, label: 'LEGENDARY reward 👑' },
]

export function getNextReward(lvl: number) {
  return REWARDS.find(r => r.level > lvl) ?? REWARDS[REWARDS.length - 1]
}

export function getWeekKey(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7))
  const week1 = new Date(d.getFullYear(), 0, 4)
  const wn = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7)
  return `${d.getFullYear()}-W${String(wn).padStart(2, '0')}`
}

export function todayString() {
  return new Date().toISOString().slice(0, 10)
}
