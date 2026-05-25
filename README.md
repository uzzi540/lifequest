# LifeQuest RPG — Deployment Guide

## Stack
- **Frontend + Backend**: Next.js 14 (App Router)
- **Database**: PostgreSQL (via Prisma ORM)
- **Auth**: NextAuth.js (JWT + bcrypt)
- **Deploy**: Vercel (app) + Railway (database)

---

## Step 1 — Set up the database on Railway

1. Go to [railway.app](https://railway.app) → sign up / log in
2. Click **New Project** → **Provision PostgreSQL**
3. Click your database → go to **Settings** tab
4. Copy the **Connection URL** (starts with `postgresql://...`)
5. Keep this tab open — you'll need it in Step 3

---

## Step 2 — Push your code to GitHub

```bash
cd lifequest
git init
git add .
git commit -m "Initial commit"
```

Then create a new repo on GitHub and push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/lifequest.git
git push -u origin main
```

---

## Step 3 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → sign up / log in
2. Click **Add New Project** → import your GitHub repo
3. Under **Environment Variables**, add these three:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Your Railway PostgreSQL URL from Step 1 |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` in your terminal and paste the result |
| `NEXTAUTH_URL` | Leave blank for now — Vercel sets this automatically |

4. Click **Deploy** → wait ~2 minutes

---

## Step 4 — Run database migrations

After Vercel deploys, you need to create the database tables.

**Option A — From your local machine (easiest):**

```bash
# In your project folder
cp .env.example .env.local
# Edit .env.local and paste your Railway DATABASE_URL

npm install
npx prisma db push
```

**Option B — From Railway terminal:**
In Railway, open your project → click the database → **Connect** tab → open a shell and run the Prisma migration manually.

---

## Step 5 — Done!

Visit your Vercel URL, create an account, and start your quest.

---

## Local development

```bash
cp .env.example .env.local
# Fill in DATABASE_URL (use Railway or a local PostgreSQL)
# Fill in NEXTAUTH_SECRET (any random string for dev)
# Set NEXTAUTH_URL=http://localhost:3000

npm install
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project structure

```
lifequest/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts   ← NextAuth handler
│   │   │   └── register/route.ts        ← Registration endpoint
│   │   ├── tasks/
│   │   │   ├── route.ts                 ← Toggle daily tasks
│   │   │   └── boss/route.ts            ← Toggle boss missions
│   │   └── user/route.ts                ← User stats
│   ├── auth/
│   │   ├── login/page.tsx               ← Login page
│   │   └── register/page.tsx            ← Register page
│   ├── dashboard/
│   │   ├── layout.tsx                   ← Protected layout + sidebar
│   │   ├── page.tsx                     ← Main dashboard
│   │   ├── stats/page.tsx               ← Statistics page
│   │   └── settings/page.tsx            ← Settings page
│   ├── layout.tsx                       ← Root layout
│   └── page.tsx                         ← Root redirect
├── components/
│   ├── Dashboard.tsx                    ← Interactive dashboard UI
│   └── Sidebar.tsx                      ← Navigation sidebar
├── lib/
│   ├── auth.ts                          ← NextAuth config
│   ├── game.ts                          ← XP/level/category logic
│   └── prisma.ts                        ← Prisma client singleton
└── prisma/
    └── schema.prisma                    ← Database schema
```

---

## Customizing tasks

Edit `lib/game.ts` to add/remove/modify categories and tasks. Each task needs:
- `key`: unique string (e.g. `"cyber_5"`)
- `name`: display name
- `xp`: XP reward

---

## Adding new features (ideas)

- **Notifications**: Use Vercel Cron Jobs to send daily email reminders via Resend or Nodemailer
- **Mobile app**: Use Expo (React Native) — your API routes work as-is
- **Skill trees**: Add a `SkillTree` table to Prisma schema and a new page
- **Social/leaderboard**: Add a `friends` relation and a `/leaderboard` page
