'use client'
/**
 * EstudianteHeader — Header superior del estudiante con su nombre y botón de cerrar sesión.
 * Se muestra en todas las vistas del estudiante (carnet y asistencia).
 */
import { useAuth } from '@/context/AuthContext'
import { LogOut } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function EstudianteHeader() {
  const { user, logout } = useAuth()

  // Generar iniciales del nombre
  const iniciales = (user?.nombre_completo || 'E')
    .split(' ')
    .slice(0, 2)
    .map(s => s[0])
    .join('')
    .toUpperCase()

  return (
    <header style={{
      background: '#FFFFFF',
      borderBottom: '1px solid #E0E2E5',
      padding: '0.75rem 1rem',
      paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))',  // espacio para notch superior
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '0.75rem',
      flexShrink: 0,  // no se encoja: el header siempre tiene tamaño fijo
      zIndex: 50,
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    }}>
      {/* Logo + nombre del estudiante */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minWidth: 0 }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: `linear-gradient(135deg, ${AZUL} 0%, ${VERDE} 100%)`,
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: '0.875rem',
          flexShrink: 0,
        }}>
          {iniciales}
        </div>
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{
            fontSize: '0.875rem',
            fontWeight: 700,
            color: NEGRO,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {user?.nombre_completo || 'Estudiante'}
          </div>
          <div style={{
            fontSize: '0.6875rem',
            color: '#706F6F',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            Estudiante
          </div>
        </div>
      </div>

      {/* Botón cerrar sesión */}
      <button
        onClick={logout}
        aria-label="Cerrar sesión"
        style={{
          background: 'rgba(220, 53, 69, 0.08)',
          color: '#DC3545',
          border: '1.5px solid rgba(220, 53, 69, 0.25)',
          borderRadius: 10,
          padding: '0.5rem 0.875rem',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
          fontSize: '0.75rem',
          fontWeight: 600,
          flexShrink: 0,
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(220, 53, 69, 0.15)'
          e.currentTarget.style.borderColor = 'rgba(220, 53, 69, 0.4)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(220, 53, 69, 0.08)'
          e.currentTarget.style.borderColor = 'rgba(220, 53, 69, 0.25)'
        }}
      >
        <LogOut size={14} />
        <span>Salir</span>
      </button>
    </header>
  )
}
