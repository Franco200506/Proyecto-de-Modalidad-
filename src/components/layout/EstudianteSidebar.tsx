'use client'
/**
 * EstudianteSidebar — Barra lateral de navegación del estudiante (solo desktop).
 * Dos opciones: Mi Carnet y Mi Asistencia.
 */
import { useNav } from '@/lib/nav'
import { IdCard, Calendar } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function EstudianteSidebar() {
  const { view, setView } = useNav()

  const items = [
    { view: 'estudiante-carnet' as const, label: 'Mi Carnet', icon: IdCard, color: AZUL },
    { view: 'estudiante-asistencia' as const, label: 'Mi Asistencia', icon: Calendar, color: VERDE },
  ]

  return (
    <aside style={{
      width: 240,
      height: '100%',
      background: '#FFFFFF',
      borderRight: '1px solid #E0E2E5',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      boxShadow: '2px 0 12px rgba(0, 0, 0, 0.04)',
    }}>
      {/* Brand */}
      <div style={{
        padding: '1.25rem 1rem',
        borderBottom: '1px solid #E8EAEC',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
      }}>
        <img
          src="/logo-unmrma.png"
          alt="Logo UNMRMA"
          style={{ width: 40, height: 40, objectFit: 'contain', flexShrink: 0, borderRadius: 6 }}
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: NEGRO, lineHeight: 1.2 }}>
            Portal del Estudiante
          </div>
          <div style={{ fontSize: '0.5625rem', color: '#706F6F', marginTop: 3, fontWeight: 500 }}>
            Ricardo Morales Avilés
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem' }}>
        <div style={{
          fontSize: '0.625rem',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          color: '#A8A7A7',
          fontWeight: 700,
          padding: '0 0.75rem',
          marginBottom: '0.625rem',
        }}>
          Mi Portal
        </div>
        {items.map((item) => {
          const Icon = item.icon
          const isActive = view === item.view
          return (
            <div
              key={item.view}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setView(item.view)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 0.875rem',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.875rem',
                color: isActive ? '#FFFFFF' : NEGRO,
                background: isActive ? item.color : 'transparent',
                marginBottom: '0.375rem',
                transition: 'all 0.2s',
              }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '0.875rem 1.25rem',
        borderTop: '1px solid #E8EAEC',
        fontSize: '0.6875rem',
        color: '#A8A7A7',
        fontWeight: 500,
        textAlign: 'center',
      }}>
        v1.1.0 · 2026
      </div>
    </aside>
  )
}
