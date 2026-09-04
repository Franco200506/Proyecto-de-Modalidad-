'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav, type ViewKey } from '@/lib/nav'
import { LayoutDashboard, Users, FolderClock, ScanLine, Zap, QrCode, UserCog, Clock } from 'lucide-react'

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
  { view: 'admin-horario', label: 'Horario', icon: Clock },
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
  const { view, setView, sidebarCollapsed, setSidebarCollapsed } = useNav()

  // En móvil, el sidebar colapsado se oculta completamente
  // En desktop, el sidebar colapsado muestra solo iconos (72px de ancho)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      // En móvil, empezar colapsado
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true)
      }
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [setSidebarCollapsed])

  if (!user) return null

  const isAdmin = hasRole('admin')
  const isGuardia = hasRole('guardia')

  // En móvil colapsado: renderizar overlay
  if (isMobile && sidebarCollapsed) {
    return null
  }

  // En móvil expandido: renderizar como overlay con backdrop
  if (isMobile && !sidebarCollapsed) {
    return (
      <>
        {/* Backdrop */}
        <div
          onClick={() => setSidebarCollapsed(true)}
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.4)',
            zIndex: 999,
            animation: 'fadeIn 0.2s ease-out',
          }}
        />
        {/* Sidebar overlay */}
        <SidebarContent
          isAdmin={isAdmin}
          isGuardia={isGuardia}
          view={view}
          setView={setView}
          collapsed={false}
          onClose={() => setSidebarCollapsed(true)}
          isMobile={true}
        />
      </>
    )
  }

  // En desktop: sidebar inline que se colapsa a solo iconos
  return (
    <SidebarContent
      isAdmin={isAdmin}
      isGuardia={isGuardia}
      view={view}
      setView={(v) => {
        setView(v)
        // En móvil, colapsar después de seleccionar
        if (isMobile) setSidebarCollapsed(true)
      }}
      collapsed={sidebarCollapsed}
      isMobile={false}
    />
  )
}

// ============================================================
// Contenido del Sidebar (reutilizable)
// ============================================================
function SidebarContent({
  isAdmin,
  isGuardia,
  view,
  setView,
  collapsed,
  onClose,
  isMobile,
}: {
  isAdmin: boolean
  isGuardia: boolean
  view: ViewKey
  setView: (v: ViewKey) => void
  collapsed: boolean
  onClose?: () => void
  isMobile: boolean
}) {
  return (
    <aside
      style={{
        width: collapsed ? 72 : 260,
        height: '100%',
        background: '#FFFFFF',
        borderRight: '1px solid #E0E2E5',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        boxShadow: '2px 0 12px rgba(0, 0, 0, 0.04)',
        transition: 'width 0.2s ease',
        position: isMobile ? 'fixed' : 'relative',
        top: isMobile ? 0 : undefined,
        left: isMobile ? 0 : undefined,
        bottom: isMobile ? 0 : undefined,
        zIndex: isMobile ? 1000 : undefined,
        animation: isMobile ? 'slideInLeft 0.2s ease-out' : undefined,
      }}
    >
      {/* Brand con logo */}
      <div style={{
        padding: collapsed ? '1rem 0.5rem' : '1.25rem 1rem',
        borderBottom: '1px solid #E8EAEC',
        display: 'flex',
        alignItems: 'center',
        gap: collapsed ? 0 : '0.75rem',
        justifyContent: collapsed ? 'center' : 'flex-start',
        overflow: 'hidden',
      }}>
        <img
          src="/logo-unmrma.png"
          alt="Logo UNMRMA"
          style={{
            width: collapsed ? 36 : 48,
            height: collapsed ? 36 : 48,
            objectFit: 'contain',
            flexShrink: 0,
            borderRadius: 8,
            transition: 'width 0.2s, height 0.2s',
          }}
        />
        {!collapsed && (
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: NEGRO, lineHeight: 1.2 }}>
              Control de Asistencia
            </div>
            <div style={{ fontSize: '0.5625rem', color: '#706F6F', marginTop: 3, fontWeight: 500, lineHeight: 1.3 }}>
              Univ. N. Multidisciplinaria
            </div>
            <div style={{ fontSize: '0.5625rem', color: '#A8A7A7', fontWeight: 500 }}>
              Ricardo Morales Avilés
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: collapsed ? '1rem 0.375rem' : '1rem 0.75rem', overflowY: 'auto' }}>
        {isAdmin && (
          <div style={{ marginBottom: '1.5rem' }}>
            {!collapsed && (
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
            )}
            {ADMIN_ITEMS.map((item) => (
              <SidebarLink
                key={item.view}
                item={item}
                isActive={view === item.view}
                collapsed={collapsed}
                onClick={() => setView(item.view)}
              />
            ))}
          </div>
        )}

        {isGuardia && (
          <div>
            {!collapsed && (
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
            )}
            {GUARDIA_ITEMS.map((item) => (
              <SidebarLink
                key={item.view}
                item={item}
                isActive={view === item.view}
                collapsed={collapsed}
                onClick={() => setView(item.view)}
              />
            ))}
          </div>
        )}
      </nav>

      {/* Footer */}
      <div style={{
        padding: collapsed ? '0.875rem 0.5rem' : '0.875rem 1.25rem',
        borderTop: '1px solid #E8EAEC',
        fontSize: collapsed ? '0.5625rem' : '0.6875rem',
        color: '#A8A7A7',
        fontWeight: 500,
        textAlign: 'center',
      }}>
        {collapsed ? 'v1.0' : 'v1.0.0 · 2026'}
      </div>
    </aside>
  )
}

// ============================================================
// SidebarLink — item individual con modo colapsado
// ============================================================
function SidebarLink({
  item,
  isActive,
  collapsed,
  onClick,
}: {
  item: NavItem
  isActive: boolean
  collapsed: boolean
  onClick: () => void
}) {
  const Icon = item.icon

  return (
    <div
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={`sidebar-link ${isActive ? 'active' : ''}`}
      style={{
        justifyContent: collapsed ? 'center' : 'flex-start',
        padding: collapsed ? '0.625rem' : undefined,
        gap: collapsed ? 0 : undefined,
      }}
    >
      <Icon size={18} />
      {!collapsed && <span>{item.label}</span>}
      {collapsed && isActive && (
        <div style={{
          position: 'absolute',
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 3,
          height: '60%',
          background: AZUL,
          borderRadius: 2,
        }} />
      )}
    </div>
  )
}
