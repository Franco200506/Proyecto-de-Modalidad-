'use client'
import { useEffect } from 'react'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { LoginView } from '@/views/LoginView'
import { DashboardView } from '@/views/DashboardView'
import { EstudiantesView } from '@/views/EstudiantesView'
import { GeneradorQrView } from '@/views/GeneradorQrView'
import { BuscadorQrView } from '@/views/BuscadorQrView'
import { ReportesView } from '@/views/ReportesView'
import { UsuariosView } from '@/views/UsuariosView'
import { HorarioView } from '@/views/HorarioView'
import { LectorQrView } from '@/views/LectorQrView'
import { AsistenciaRapidaView } from '@/views/AsistenciaRapidaView'
import { EstudianteCarnetView } from '@/views/EstudianteCarnetView'
import { EstudianteAsistenciaView } from '@/views/EstudianteAsistenciaView'
import { EstudianteBottomNav } from '@/components/layout/EstudianteBottomNav'
import { EstudianteHeader } from '@/components/layout/EstudianteHeader'
import { EstudianteSidebar } from '@/components/layout/EstudianteSidebar'
import { Loader2 } from 'lucide-react'

function AppShell() {
  const { user, loading, hasRole } = useAuth()
  const { view, setView } = useNav()

  // If user logs out, reset view
  useEffect(() => {
    if (!user && view !== 'login') {
      setView('login')
    }
  }, [user, view, setView])

  // If user logs in and is on login view, redirect by role
  useEffect(() => {
    if (user && view === 'login') {
      if (user.rol === 'admin') setView('admin-dashboard')
      else if (user.rol === 'guardia') setView('guardia-lector')
      else if (user.rol === 'estudiante') setView('estudiante-carnet')
    }
  }, [user, view, setView])

  // Guard against role-restricted views
  useEffect(() => {
    if (!user) return
    const adminViews = ['admin-dashboard', 'admin-estudiantes', 'admin-generador-qr', 'admin-buscador-qr', 'admin-reportes', 'admin-usuarios', 'admin-horario']
    const guardiaViews = ['guardia-lector', 'guardia-asistencia-rapida']
    const estudianteViews = ['estudiante-carnet', 'estudiante-asistencia']

    if (adminViews.includes(view) && !hasRole('admin')) {
      setView('guardia-lector')
    } else if (guardiaViews.includes(view) && !hasRole('guardia')) {
      setView('admin-dashboard')
    } else if (estudianteViews.includes(view) && user.rol !== 'estudiante') {
      setView('admin-dashboard')
    }
  }, [user, view, hasRole, setView])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF' }}>
        <Loader2 size={32} className="spin" style={{ color: '#5AB24B' }} />
      </div>
    )
  }

  // Not authenticated → only show login
  if (!user || view === 'login') {
    return <LoginView />
  }

  // ============================================================
  // ESTUDIANTE: layout responsivo
  // En móvil: layout tipo app nativa (max-width 480px + bottom nav)
  // En desktop: layout full-screen como el admin (sin max-width)
  // ============================================================
  if (user.rol === 'estudiante') {
    let content: React.ReactNode = null
    switch (view) {
      case 'estudiante-carnet': content = <EstudianteCarnetView />; break
      case 'estudiante-asistencia': content = <EstudianteAsistenciaView />; break
      default: content = <EstudianteCarnetView />
    }

    return (
      <>
        {/* CSS para detectar móvil vs desktop */}
        <style>{`
          .estudiante-layout-mobile { display: flex !important; }
          .estudiante-layout-desktop { display: none !important; }
          @media (min-width: 769px) {
            .estudiante-layout-mobile { display: none !important; }
            .estudiante-layout-desktop { display: flex !important; }
          }
        `}</style>

        {/* Layout móvil (max 480px, bottom nav) */}
        <div className="estudiante-layout-mobile" style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          background: '#F5F8FA',
          maxWidth: '480px',
          width: '100%',
          margin: '0 auto',
          boxShadow: '0 0 40px rgba(0,0,0,0.08)',
          overflow: 'hidden',
        }}>
          <EstudianteHeader />
          <main style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch',
            position: 'relative',
          }}>
            {content}
          </main>
          <EstudianteBottomNav />
        </div>

        {/* Layout desktop (full-screen con sidebar como el admin) */}
        <div className="estudiante-layout-desktop" style={{
          display: 'flex',
          width: '100vw',
          height: '100vh',
          background: '#F5F8FA',
          overflow: 'hidden',
        }}>
          <EstudianteSidebar />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <EstudianteHeader />
            <main style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              background: '#F5F8FA',
            }}>
              {content}
            </main>
          </div>
        </div>
      </>
    )
  }

  // ============================================================
  // ADMIN y GUARDIA: layout normal con sidebar
  // ============================================================
  let content: React.ReactNode = null
  switch (view) {
    case 'admin-dashboard': content = <DashboardView />; break
    case 'admin-estudiantes': content = <EstudiantesView />; break
    case 'admin-generador-qr': content = <GeneradorQrView />; break
    case 'admin-buscador-qr': content = <BuscadorQrView />; break
    case 'admin-reportes': content = <ReportesView />; break
    case 'admin-usuarios': content = <UsuariosView />; break
    case 'admin-horario': content = <HorarioView />; break
    case 'guardia-lector': content = <LectorQrView />; break
    case 'guardia-asistencia-rapida': content = <AsistenciaRapidaView />; break
    default: content = <LoginView />
  }

  return (
    <div className="app-shell-desktop" style={{ display: 'flex', width: '100vw', height: '100vh', background: '#FFFFFF', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header />
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            background: '#FFFFFF',
          }}
        >
          {content}
        </main>
        <Footer />
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
