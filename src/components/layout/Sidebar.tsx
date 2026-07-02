'use client'
import { useAuth } from '@/context/AuthContext'
import { useNav, type ViewKey } from '@/lib/nav'
import { LayoutDashboard, Users, FolderClock, ScanLine, Zap, ShieldCheck, QrCode } from 'lucide-react'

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
]

const GUARDIA_ITEMS: NavItem[] = [
  { view: 'guardia-lector', label: 'Escanear QR', icon: ScanLine },
  { view: 'guardia-asistencia-rapida', label: 'Registro Rápido', icon: Zap },
]

// Paleta corporativa
const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const GRIS = '#706F6F'
const GRIS_OSCURO = '#4A4949'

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
      }}
    >
      {/* Brand */}
      <div
        style={{
          padding: '1.5rem 1.25rem',
          borderBottom: '1px solid #E0E2E5',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: 40, height: 40, borderRadius: 10,
              background: `linear-gradient(135deg, ${AZUL}, ${AZUL_OSCURO})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0, 157, 213, 0.25)',
            }}
          >
            <ShieldCheck size={22} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: GRIS_OSCURO, lineHeight: 1.2 }}>
              Control de Asistencia
            </div>
            <div style={{ fontSize: '0.6875rem', color: GRIS, marginTop: 2 }}>
              Universidad
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
        {isAdmin && (
          <div style={{ marginBottom: '1.25rem' }}>
            <div
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: GRIS,
                fontWeight: 700,
                padding: '0 0.75rem',
                marginBottom: '0.5rem',
              }}
            >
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
            <div
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: GRIS,
                fontWeight: 700,
                padding: '0 0.75rem',
                marginBottom: '0.5rem',
              }}
            >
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
      <div
        style={{
          padding: '0.75rem 1.25rem',
          borderTop: '1px solid #E0E2E5',
          fontSize: '0.6875rem',
          color: GRIS,
        }}
      >
        v1.0.0 (2026)
      </div>
    </aside>
  )
}
