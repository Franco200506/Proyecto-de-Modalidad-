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
        background: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      {/* Brand */}
      <div
        style={{
          padding: '1.5rem 1.25rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <ShieldCheck size={28} className="text-blue-400" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#f8fafc' }}>Menú Principal</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Sistema de Asistencia</div>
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
                color: '#475569',
                fontWeight: 600,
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
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{item.label}</span>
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
                color: '#475569',
                fontWeight: 600,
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
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{item.label}</span>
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
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          fontSize: '0.6875rem',
          color: '#475569',
        }}
      >
        v1.0.0 (2026)
      </div>
    </aside>
  )
}
