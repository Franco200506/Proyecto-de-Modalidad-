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
import { SolicitudesView } from '@/views/SolicitudesView'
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
      else setView('guardia-lector')
    }
  }, [user, view, setView])

  // Guard against role-restricted views
  useEffect(() => {
    if (!user) return
    const adminViews = ['admin-dashboard', 'admin-estudiantes', 'admin-generador-qr', 'admin-buscador-qr', 'admin-reportes', 'admin-usuarios', 'admin-horario', 'admin-solicitudes']
    const guardiaViews = ['guardia-lector', 'guardia-asistencia-rapida']
    if (adminViews.includes(view) && !hasRole('admin')) {
      // Non-admin trying to access admin view → bounce to guardia
      setView('guardia-lector')
    } else if (guardiaViews.includes(view) && !hasRole('guardia')) {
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

  // Render the active view
  let content: React.ReactNode = null
  switch (view) {
    case 'admin-dashboard': content = <DashboardView />; break
    case 'admin-estudiantes': content = <EstudiantesView />; break
    case 'admin-generador-qr': content = <GeneradorQrView />; break
    case 'admin-buscador-qr': content = <BuscadorQrView />; break
    case 'admin-reportes': content = <ReportesView />; break
    case 'admin-usuarios': content = <UsuariosView />; break
    case 'admin-horario': content = <HorarioView />; break
    case 'admin-solicitudes': content = <SolicitudesView />; break
    case 'guardia-lector': content = <LectorQrView />; break
    case 'guardia-asistencia-rapida': content = <AsistenciaRapidaView />; break
    default: content = <LoginView />
  }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#FFFFFF' }}>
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
