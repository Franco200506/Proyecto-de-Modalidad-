'use client'
import { useAuth } from '@/context/AuthContext'
import { GraduationCap, LogOut } from 'lucide-react'

// Paleta corporativa
const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const AZUL_CLARO = '#4DBBE5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function Header() {
  const { user, logout } = useAuth()
  if (!user) return null

  const rolBadgeClass = user.rol === 'admin' ? 'badge badge-admin' : 'badge badge-guardia'

  return (
    <header
      style={{
        height: 70,
        background: AZUL,
        borderBottom: `2px solid ${VERDE}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        <GraduationCap size={24} style={{ color: NEGRO }} />
        <h1
          style={{
            fontSize: '1.125rem',
            fontWeight: 700,
            color: NEGRO,
            margin: 0,
          }}
        >
          Control de Asistencia
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <span style={{ fontSize: '0.875rem', color: NEGRO, fontWeight: 700 }}>
            {user.nombre_completo}
          </span>
          <span className={rolBadgeClass}>{user.rol}</span>
        </div>
        <button
          className="btn-secondary"
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.375rem',
            fontSize: '0.875rem', padding: '0.5rem 0.875rem',
          }}
        >
          <LogOut size={16} />
          Salir
        </button>
      </div>
    </header>
  )
}
