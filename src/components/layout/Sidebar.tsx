'use client'
import { useAuth } from '@/context/AuthContext'
import { useNav, type ViewKey } from '@/lib/nav'
import { LayoutDashboard, Users, FolderClock, ScanLine, Zap, ShieldCheck, QrCode, UserCog } from 'lucide-react'

interface NavItem {
  view: ViewKey
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

const ADMIN_ITEMS: NavItem[] = [
  { view: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'admin-estudiantes', label: 'Estudiantes', icon: Users },
  { view: 'admin-buscador-qr', label: 'Generar QR', icon: QrCode },
  { view: 'admin-reportes', label: 'Reportes', icon: FolderClock },
  { view: 'admin-usuarios', label: 'Guardias', icon: UserCog },
]

const GUARDIA_ITEMS: NavItem[] = [
  { view: 'guardia-lector', label: 'Escanear QR', icon: ScanLine },
  { view: 'guardia-asistencia-rapida', label: 'Registro Rápido', icon: Zap },
]

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const NEGRO = '#000000'

export function Sidebar() {
  const { user, hasRole } = useAuth()
  const { view, setView } = useNav()

  if (!user) return null

  const isAdmin = hasRole('admin')
  const isGuardia = hasRole('guardia')

  return (
    <aside
      style={{
        width: 260,
        height: '100%',
        background: '#FFFFFF',
        borderRight: '1px solid #E0E2E5',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        boxShadow: '2px 0 12px rgba(0, 0, 0, 0.04)',
      }}
    >
      {/* Brand — diseño mejorado */}
      <div style={{
        padding: '1.5rem 1.25rem',
        borderBottom: '1px solid #E8EAEC',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `linear-gradient(135deg, ${AZUL} 0%, ${VERDE} 100%)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(0, 157, 213, 0.2)',
          border: '1.5px solid rgba(0, 157, 213, 0.15)',
        }}>
          <ShieldCheck size={22} color={NEGRO} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: NEGRO, lineHeight: 1.25 }}>
            Control de Asistencia
          </div>
          <div style={{ fontSize: '0.6875rem', color: '#706F6F', marginTop: 2, fontWeight: 500 }}>
            Universidad
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
        {isAdmin && (
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{
              fontSize: '0.625rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: '#A8A7A7',
              fontWeight: 700,
              padding: '0 0.75rem',
              marginBottom: '0.625rem',
            }}>
              Administración
            </div>
            {ADMIN_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = view === item.view
              return (
                <div
                  key={item.view}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={() => setView(item.view)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
              )
            })}
          </div>
        )}

        {isGuardia && (
          <div>
            <div style={{
              fontSize: '0.625rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: '#A8A7A7',
              fontWeight: 700,
              padding: '0 0.75rem',
              marginBottom: '0.625rem',
            }}>
              Seguridad
            </div>
            {GUARDIA_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = view === item.view
              return (
                <div
                  key={item.view}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={() => setView(item.view)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
              )
            })}
          </div>
        )}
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
        v1.0.0 · 2026
      </div>
    </aside>
  )
}
