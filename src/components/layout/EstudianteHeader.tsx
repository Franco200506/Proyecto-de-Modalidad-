'use client'
/**
 * EstudianteHeader — Header del estudiante.
 * En desktop: avatar + nombre + botón Salir (como antes).
 * En móvil: botón hamburguesa + avatar + nombre + botón Salir.
 */
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { LogOut, Menu, X, IdCard, Calendar } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function EstudianteHeader() {
  const { user, logout } = useAuth()
  const { view, setView } = useNav()
  const [menuOpen, setMenuOpen] = useState(false)

  const iniciales = (user?.nombre_completo || 'E')
    .split(' ')
    .slice(0, 2)
    .map(s => s[0])
    .join('')
    .toUpperCase()

  const menuItems = [
    { view: 'estudiante-carnet' as const, label: 'Mi Carnet', icon: IdCard, color: AZUL },
    { view: 'estudiante-asistencia' as const, label: 'Mi Asistencia', icon: Calendar, color: VERDE },
  ]

  return (
    <>
      <header style={{
        background: '#FFFFFF',
        borderBottom: '1px solid #E0E2E5',
        padding: '0.75rem 1rem',
        paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        flexShrink: 0,
        zIndex: 50,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      }}>
        {/* Lado izquierdo: hamburguesa (solo móvil) + avatar + nombre */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minWidth: 0 }}>
          {/* Botón hamburguesa - solo móvil */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Abrir menú"
            className="est-hamburger-btn"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.375rem',
              color: AZUL,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              flexShrink: 0,
            }}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Avatar */}
          <div style={{
            width: 36, height: 36,
            borderRadius: 10,
            background: `linear-gradient(135deg, ${AZUL} 0%, ${VERDE} 100%)`,
            color: '#FFFFFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.875rem',
            flexShrink: 0,
          }}>
            {iniciales}
          </div>

          {/* Nombre */}
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div style={{
              fontSize: '0.875rem', fontWeight: 700, color: NEGRO,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user?.nombre_completo || 'Estudiante'}
            </div>
            <div style={{
              fontSize: '0.6875rem', color: '#706F6F',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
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
            display: 'flex', alignItems: 'center', gap: '0.375rem',
            fontSize: '0.75rem', fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <LogOut size={14} />
          <span className="est-logout-text">Salir</span>
        </button>
      </header>

      {/* CSS: ocultar hamburguesa en desktop, ocultar texto "Salir" en móvil muy pequeño */}
      <style>{`
        .est-hamburger-btn { display: flex !important; }
        @media (min-width: 1024px) {
          .est-hamburger-btn { display: none !important; }
        }
        @media (max-width: 400px) {
          .est-logout-text { display: none !important; }
        }
      `}</style>

      {/* Menú deslizable (solo móvil) */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0, 0, 0, 0.4)',
              zIndex: 999,
            }}
          />
          {/* Panel deslizable */}
          <aside style={{
            position: 'fixed',
            top: 0, left: 0, bottom: 0,
            width: 260,
            background: '#FFFFFF',
            borderRight: '1px solid #E0E2E5',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            boxShadow: '4px 0 20px rgba(0, 0, 0, 0.15)',
            animation: 'slideInLeft 0.2s ease-out',
          }}>
            {/* Header del panel */}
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
              <button
                onClick={() => setMenuOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#706F6F', flexShrink: 0 }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Items de navegación */}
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
              {menuItems.map((item) => {
                const Icon = item.icon
                const isActive = view === item.view
                return (
                  <div
                    key={item.view}
                    onClick={() => {
                      setView(item.view)
                      setMenuOpen(false)
                    }}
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
                      transition: 'background 0.2s',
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
        </>
      )}
    </>
  )
}
