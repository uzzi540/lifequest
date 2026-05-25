// app/dashboard/settings/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export default async function SettingsPage() {
  const session = await getServerSession(authOptions)
  const user = session?.user

  const card = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px', marginBottom: 16 } as React.CSSProperties
  const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' } as React.CSSProperties

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.5px' }}>Settings</h1>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>Manage your account and preferences.</p>

      <div style={card}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>👤 Account</div>
        <div style={row}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Name</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>{user?.name}</div>
          </div>
        </div>
        <div style={{ ...row, borderBottom: 'none' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Email</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>{user?.email}</div>
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>🎮 Game rules</div>
        <div style={row}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Daily task reset</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Tasks reset every midnight automatically</div>
          </div>
          <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>Active</span>
        </div>
        <div style={row}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Weekly boss reset</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Boss missions reset every Monday</div>
          </div>
          <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>Active</span>
        </div>
        <div style={{ ...row, borderBottom: 'none' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>XP penalties</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Breaking streak stops XP accumulation</div>
          </div>
          <span style={{ fontSize: 12, color: 'var(--amber)', fontWeight: 600 }}>Enabled</span>
        </div>
      </div>

      <div style={card}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📖 About</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
          LifeQuest is your personal real-life RPG system. Complete daily tasks to earn XP, level up, and unlock rewards.
          Built with Next.js, PostgreSQL, and Prisma.
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)' }}>Version 1.0.0</div>
      </div>
    </div>
  )
}
