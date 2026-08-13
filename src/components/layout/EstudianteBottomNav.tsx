'use client'
/**
 * EstudianteBottomNav — Barra de navegación inferior móvil para el estudiante.
 * Dos opciones: Mi Carnet y Mi Asistencia.
 */
import { useNav } from '@/lib/nav'
import { IdCard, Calendar } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const GRIS = '#A8A7A7'

export function EstudianteBottomNav() {
  const { view, setView } = useNav()

  const items = [
    { view: 'estudiante-carnet' as const, label: 'Carnet', icon: IdCard, color: AZUL },
    { view: 'estudiante-asistencia' as const, label: 'Asistencia', icon: Calendar, color: VERDE },
  ]

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      maxWidth: '480px',
      background: '#FFFFFF',
      borderTop: '1px solid #E0E2E5',
      display: 'flex',
      padding: '0.5rem 0',
      paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))',
      zIndex: 100,
      boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.06)',
    }}>
      {items.map((item) => {
        const Icon = item.icon
        const isActive = view === item.view
        return (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.5rem 0.25rem',
              color: isActive ? item.color : GRIS,
              transition: 'all 0.2s',
            }}
          >
            <Icon size={22} style={{
              transition: 'transform 0.2s',
              transform: isActive ? 'scale(1.1)' : 'scale(1)',
            }} />
            <span style={{
              fontSize: '0.6875rem',
              fontWeight: 600,
              letterSpacing: '0.02em',
            }}>
              {item.label}
            </span>
            {isActive && (
              <div style={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                background: item.color,
                marginTop: '-0.125rem',
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
