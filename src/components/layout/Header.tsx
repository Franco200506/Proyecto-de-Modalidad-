'use client'
import { useAuth } from '@/context/AuthContext'
import { LogOut } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function Header() {
  const { user, logout } = useAuth()
  if (!user) return null

  const rolBadgeClass = user.rol === 'admin' ? 'badge badge-admin' : 'badge badge-guardia'

  return (
    <header
      style={{
        height: 68,
        background: '#FFFFFF',
        borderBottom: '1px solid #E0E2E5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.75rem',
        flexShrink: 0,
        position: 'relative',
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.03)',
      }}
    >
      {/* Banda decorativa inferior */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${AZUL} 0%, ${AZUL} 65%, ${VERDE} 65%, ${VERDE} 100%)`,
      }} />

      {/* Logo + nombre */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <img
          src="/logo-universidad.png"
          alt="Logo Universidad"
          style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 6 }}
        />
        <div>
          <h1 style={{
            fontSize: '1rem',
            fontWeight: 700,
            color: NEGRO,
            margin: 0,
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
          }}>
            Control de Asistencia
          </h1>
          <div style={{ fontSize: '0.625rem', color: '#706F6F', fontWeight: 500 }}>
            Univ. Nacional Multidisciplinaria R. Morales Avilés
          </div>
        </div>
      </div>

      {/* Usuario + logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8125rem', color: NEGRO, fontWeight: 600, lineHeight: 1.2 }}>
              {user.nombre_completo}
            </div>
          </div>
          <span className={rolBadgeClass}>{user.rol}</span>
        </div>
        <button
          className="btn-blue"
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.375rem',
            fontSize: '0.8125rem', padding: '0.5rem 0.875rem',
          }}
        >
          <LogOut size={15} />
          Salir
        </button>
      </div>
    </header>
  )
}
