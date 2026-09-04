'use client'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { LogOut, Menu, X } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function Header() {
  const { user, logout } = useAuth()
  const { sidebarCollapsed, toggleSidebar } = useNav()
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
        padding: '0 1rem 0 0.75rem',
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

      {/* Lado izquierdo: botón hamburguesa + logo + título */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
        {/* Botón hamburguesa */}
        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Abrir menú' : 'Cerrar menú'}
          aria-expanded={!sidebarCollapsed}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0.5rem',
            color: AZUL,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 157, 213, 0.08)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          {sidebarCollapsed ? <Menu size={22} /> : <X size={22} />}
        </button>

        {/* Logo */}
        <img
          src="/logo-unmrma.png"
          alt="Logo UNMRMA"
          style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 6, flexShrink: 0 }}
        />

        {/* Título: se oculta en pantallas pequeñas */}
        <div style={{ minWidth: 0 }} className="header-title">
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
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="header-user-info">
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
          <span className="header-logout-text">Salir</span>
        </button>
      </div>
    </header>
  )
}
