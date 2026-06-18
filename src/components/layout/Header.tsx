'use client'
import { useAuth } from '@/context/AuthContext'
import { GraduationCap, LogOut } from 'lucide-react'

export function Header() {
  const { user, logout } = useAuth()
  if (!user) return null

  const rolBadgeClass = user.rol === 'admin' ? 'badge badge-admin' : 'badge badge-guardia'

  return (
    <header
      style={{
        height: 70,
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        <GraduationCap size={24} className="text-blue-400" />
        <h1
          style={{
            fontSize: '1.125rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            margin: 0,
          }}
        >
          Control de Asistencia
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <span style={{ fontSize: '0.875rem', color: '#cbd5e1', fontWeight: 500 }}>
            {user.nombre_completo}
          </span>
          <span className={rolBadgeClass}>{user.rol}</span>
        </div>
        <button className="btn-secondary" onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem' }}>
          <LogOut size={16} />
          Salir
        </button>
      </div>
    </header>
  )
}
