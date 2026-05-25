'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/dashboard/stats', label: 'Statistics', icon: '📊' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
]

export function Sidebar({ userName }: { userName: string }) {
  const path = usePathname()

  return (
    <nav style={{
      width: 220, minHeight: '100vh', background: 'var(--surface)',
      borderRight: '1px solid var(--border)', padding: '24px 16px',
      display: 'flex', flexDirection: 'column', gap: 4,
      position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', flexShrink: 0,
    }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
        ⚔️ LifeQuest
      </div>

      <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', padding: '8px 12px 4px' }}>Menu</span>

      {NAV.map(n => (
        <Link key={n.href} href={n.href} style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
          borderRadius: 8, color: path === n.href ? 'var(--accent)' : 'var(--muted)',
          background: path === n.href ? 'rgba(124,110,245,0.15)' : 'transparent',
          fontWeight: 500, fontSize: 13, textDecoration: 'none', transition: 'all 0.15s',
        }}>
          <span>{n.icon}</span> {n.label}
        </Link>
      ))}

      <div style={{ marginTop: 'auto', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: 14, textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #7c6ef5, #22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontSize: 20, fontWeight: 700, color: '#fff' }}>
          {userName.charAt(0).toUpperCase()}
        </div>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{userName}</div>
        <button
          onClick={() => signOut({ callbackUrl: '/auth/login' })}
          style={{ marginTop: 10, background: 'var(--surface3)', border: 'none', color: 'var(--muted)', borderRadius: 6, padding: '6px 14px', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}
