'use client'
/**
 * EstudianteAsistenciaView — Historial de asistencia del estudiante.
 * Vista móvil con resumen de KPIs y lista cronológica de registros.
 *
 * Se actualiza en TIEMPO REAL cuando un guardia o admin registra una
 * entrada/salida para este estudiante específico (vía WebSocket).
 */
import { useEffect, useState, useCallback, useRef } from 'react'
import { apiFetch } from '@/lib/api-client'
import { useAuth } from '@/context/AuthContext'
import { useWebSocket } from '@/lib/useWebSocket'
import {
  Calendar, Clock, LogIn, LogOut, CheckCircle, AlertTriangle,
  RefreshCw, TrendingUp, TrendingDown, Bell, Download, FileText,
} from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const AMARILLO = '#F5A623'
const GRIS = '#706F6F'

interface AsistenciaItem {
  id: number
  tipo: string
  metodo: string
  estado: string
  puntualidad: string | null
  fecha_hora: string
}

interface Resumen {
  total: number
  entradas: number
  salidas: number
  puntuales: number
  tardias: number
  ultima_entrada: string | null
  ultima_salida: string | null
}

export function EstudianteAsistenciaView() {
  const { user } = useAuth()
  // user.username para el estudiante es su carnet (ver /api/auth-estudiante/route.ts)
  const miCarnet = user?.username || ''

  const [asistencias, setAsistencias] = useState<AsistenciaItem[]>([])
  const [resumen, setResumen] = useState<Resumen | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notificacion, setNotificacion] = useState<string | null>(null)
  const notifTimerRef = useRef<any>(null)

  const cargar = useCallback(async () => {
    setError('')
    try {
      const data = await apiFetch<{ asistencias: AsistenciaItem[]; resumen: Resumen }>(
        '/api/estudiante/mi-asistencia?limite=100'
      )
      setAsistencias(data.asistencias)
      setResumen(data.resumen)
    } catch (err: any) {
      setError(err?.error || 'Error cargando tu historial')
    } finally {
      setLoading(false)
    }
  }, [])

  // Carga inicial
  useEffect(() => { cargar() }, [cargar])

  // ============================================================
  // Descarga del historial en Excel o Word
  // ============================================================
  async function descargarHistorial(formato: 'excel' | 'word') {
    if (!resumen || asistencias.length === 0) {
      alert('No tienes registros de asistencia para descargar.')
      return
    }

    const token = localStorage.getItem('token') || ''
    const carnet = miCarnet

    try {
      // Usar los endpoints existentes del sistema
      const fechaFin = new Date().toISOString().slice(0, 10)
      const fechaInicio = new Date()
      fechaInicio.setFullYear(fechaInicio.getFullYear() - 1)
      const fechaInicioStr = fechaInicio.toISOString().slice(0, 10)

      if (formato === 'excel') {
        // Descargar via el endpoint de reportes del guardia (genera Excel)
        const res = await fetch(
          `/api/reportes/guardias-xlsx?fechaInicio=${fechaInicioStr}&fechaFin=${fechaFin}&carnet=${encodeURIComponent(carnet)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        if (!res.ok) throw new Error('Error generando Excel')
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Mi_Asistencia_${carnet}.xlsx`
        a.click()
        URL.revokeObjectURL(url)
      } else {
        // Descargar via el endpoint de reportes Word
        const res = await fetch(
          `/api/reportes/historial-word?carnet=${encodeURIComponent(carnet)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        if (!res.ok) throw new Error('Error generando Word')
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Mi_Asistencia_${carnet}.docx`
        a.click()
        URL.revokeObjectURL(url)
      }
    } catch (err: any) {
      alert('Error al descargar: ' + (err?.message || 'desconocido'))
    }
  }

  // ============================================================
  // WebSocket: escuchar registros en tiempo real
  // Cuando un guardia/admin escanea el QR del estudiante,
  // el backend emite 'asistencia:registrada' con el carnet.
  // Si el carnet coincide con el del estudiante autenticado,
  // recargamos la lista y mostramos una notificación.
  // ============================================================
  useWebSocket('asistencia:registrada', (data: any) => {
    if (!data?.carnet) return
    // Comparar case-insensitive porque el carnet viene en mayúsculas de la BD
    if (String(data.carnet).toUpperCase() !== miCarnet.toUpperCase()) return

    // Recargar la lista en background (sin loading spinner para no romper UX)
    cargar()

    // Mostrar notificación visual
    const tipo = data.tipo === 'entrada' ? 'Entrada' : 'Salida'
    const puntualidad = data.puntualidad === 'tardia' ? ' (TARDÍA)' : ''
    const hora = new Date(data.fecha_hora).toLocaleTimeString('es-GT', {
      timeZone: 'America/Guatemala',
      hour: '2-digit', minute: '2-digit',
      hour12: true,
    })
    setNotificacion(`✓ ${tipo} registrada a las ${hora}${puntualidad}`)

    // Limpiar notificación después de 5 segundos
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current)
    notifTimerRef.current = setTimeout(() => setNotificacion(null), 5000)
  })

  // Cleanup del timer al desmontar
  useEffect(() => {
    return () => {
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current)
    }
  }, [])

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: GRIS }}>
        <RefreshCw size={32} className="spin" style={{ margin: '0 auto 0.5rem' }} />
        <p style={{ fontSize: '0.875rem' }}>Cargando tu historial...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ color: '#DC3545', margin: '0 auto 0.75rem' }} />
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#000', marginBottom: '0.5rem' }}>
          Error
        </h2>
        <p style={{ fontSize: '0.875rem', color: GRIS, marginBottom: '1.5rem' }}>{error}</p>
        <button className="btn-primary" onClick={cargar} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={16} /> Reintentar
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '1rem', paddingBottom: '2rem' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '1rem', padding: '0.5rem 0',
      }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#000', margin: 0 }}>
            Mi Asistencia
          </h1>
          <p style={{ fontSize: '0.75rem', color: GRIS, margin: '0.125rem 0 0' }}>
            Historial de tus registros
          </p>
        </div>
        <button
          onClick={cargar}
          aria-label="Refrescar"
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', color: AZUL }}
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Notificación de nuevo registro en tiempo real */}
      {notificacion && (
        <div style={{
          background: 'rgba(90, 178, 75, 0.1)',
          border: '1.5px solid rgba(90, 178, 75, 0.4)',
          borderRadius: 12,
          padding: '0.75rem 1rem',
          marginBottom: '1rem',
          display: 'flex', alignItems: 'center', gap: '0.625rem',
          fontSize: '0.875rem',
          color: '#3F8A33',
          fontWeight: 600,
          animation: 'fadeInDown 0.3s ease-out',
        }}>
          <CheckCircle size={18} style={{ color: VERDE, flexShrink: 0 }} />
          <span>{notificacion}</span>
        </div>
      )}

      {/* Indicador de conexión en tiempo real */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.375rem',
        fontSize: '0.6875rem',
        color: '#706F6F',
        marginBottom: '0.75rem',
      }}>
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: VERDE,
          display: 'inline-block',
          animation: 'pulse 2s infinite',
        }} />
        Actualización en tiempo real activada
      </div>

      {/* KPIs */}
      {resumen && (
        <>
          {/* KPIs grandes */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem',
            marginBottom: '0.5rem',
          }}>
            <KpiCard
              label="Entradas"
              value={resumen.entradas}
              icon={<LogIn size={16} />}
              color={VERDE}
              bg="rgba(90, 178, 75, 0.08)"
            />
            <KpiCard
              label="Salidas"
              value={resumen.salidas}
              icon={<LogOut size={16} />}
              color={AZUL}
              bg="rgba(0, 157, 213, 0.08)"
            />
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}>
            <KpiCard
              label="Puntuales"
              value={resumen.puntuales}
              icon={<TrendingUp size={16} />}
              color={VERDE}
              bg="rgba(90, 178, 75, 0.08)"
            />
            <KpiCard
              label="Tardías"
              value={resumen.tardias}
              icon={<TrendingDown size={16} />}
              color={AMARILLO}
              bg="rgba(245, 166, 35, 0.08)"
            />
          </div>

          {/* Última entrada */}
          {resumen.ultima_entrada && (
            <div style={{
              background: 'rgba(90, 178, 75, 0.06)',
              border: '1px solid rgba(90, 178, 75, 0.2)',
              borderRadius: 10,
              padding: '0.75rem 1rem',
              marginBottom: '1.25rem',
              display: 'flex', alignItems: 'center', gap: '0.625rem',
              fontSize: '0.8125rem',
            }}>
              <CheckCircle size={16} style={{ color: VERDE, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: '#000' }}>Última entrada</div>
                <div style={{ color: GRIS, fontSize: '0.75rem' }}>
                  {formatearFecha(resumen.ultima_entrada)}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Botones de descarga */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '1rem',
      }}>
        <button
          onClick={() => descargarHistorial('excel')}
          style={{
            flex: 1,
            padding: '0.625rem',
            background: 'rgba(90, 178, 75, 0.08)',
            color: '#3F8A33',
            border: '1.5px solid rgba(90, 178, 75, 0.25)',
            borderRadius: 10,
            fontWeight: 600,
            fontSize: '0.75rem',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem',
          }}
        >
          <Download size={14} /> Excel
        </button>
        <button
          onClick={() => descargarHistorial('word')}
          style={{
            flex: 1,
            padding: '0.625rem',
            background: 'rgba(0, 157, 213, 0.08)',
            color: AZUL,
            border: '1.5px solid rgba(0, 157, 213, 0.25)',
            borderRadius: 10,
            fontWeight: 600,
            fontSize: '0.75rem',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem',
          }}
        >
          <FileText size={14} /> Word
        </button>
      </div>

      {/* Lista de registros */}
      <h2 style={{
        fontSize: '0.875rem', fontWeight: 700, color: '#000',
        textTransform: 'uppercase', letterSpacing: '0.05em',
        margin: '1rem 0 0.5rem',
      }}>
        Registros recientes
      </h2>

      {asistencias.length === 0 ? (
        <div style={{
          padding: '2rem', textAlign: 'center', color: GRIS,
          background: '#F5F8FA', borderRadius: 12,
        }}>
          <Calendar size={40} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
          <p style={{ fontSize: '0.875rem', margin: 0 }}>
            No tienes registros de asistencia aún.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {asistencias.map((a) => (
            <AsistenciaItemCard key={a.id} item={a} />
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// KPI Card
// ============================================================
function KpiCard({ label, value, icon, color, bg }: {
  label: string
  value: number
  icon: React.ReactNode
  color: string
  bg: string
}) {
  return (
    <div style={{
      background: bg,
      borderRadius: 12,
      padding: '0.875rem 1rem',
      border: `1px solid ${color}30`,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.375rem',
        marginBottom: '0.25rem',
        color, fontSize: '0.6875rem', fontWeight: 600,
        textTransform: 'uppercase', letterSpacing: '0.05em',
      }}>
        {icon}
        {label}
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#000' }}>
        {value}
      </div>
    </div>
  )
}

// ============================================================
// Asistencia Item Card
// ============================================================
function AsistenciaItemCard({ item }: { item: AsistenciaItem }) {
  const esEntrada = item.tipo === 'entrada'
  const esTardia = item.puntualidad === 'tardia'
  const esPuntual = item.puntualidad === 'puntual'

  const fechaObj = new Date(item.fecha_hora)
  const fechaStr = fechaObj.toLocaleDateString('es-GT', {
    timeZone: 'America/Guatemala',
    day: '2-digit', month: 'short', year: 'numeric',
  })
  const horaStr = fechaObj.toLocaleTimeString('es-GT', {
    timeZone: 'America/Guatemala',
    hour: '2-digit', minute: '2-digit',
    hour12: true,
  })

  return (
    <div style={{
      background: '#FFFFFF',
      borderRadius: 12,
      padding: '0.875rem 1rem',
      border: '1px solid #E0E2E5',
      display: 'flex', alignItems: 'center', gap: '0.75rem',
    }}>
      {/* Icono tipo */}
      <div style={{
        width: 36, height: 36,
        borderRadius: 10,
        background: esEntrada ? 'rgba(90, 178, 75, 0.12)' : 'rgba(0, 157, 213, 0.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        {esEntrada ? (
          <LogIn size={18} style={{ color: VERDE }} />
        ) : (
          <LogOut size={18} style={{ color: AZUL }} />
        )}
      </div>

      {/* Detalle */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          marginBottom: '0.125rem',
        }}>
          <span style={{
            fontSize: '0.875rem', fontWeight: 700, color: '#000',
          }}>
            {esEntrada ? 'Entrada' : 'Salida'}
          </span>
          {esEntrada && (
            <span style={{
              fontSize: '0.625rem', fontWeight: 700,
              padding: '0.125rem 0.5rem',
              borderRadius: 999,
              background: esTardia ? 'rgba(245, 166, 35, 0.15)' : 'rgba(90, 178, 75, 0.15)',
              color: esTardia ? '#8B6B1F' : '#3F8A33',
              letterSpacing: '0.04em',
            }}>
              {esTardia ? 'TARDÍA' : 'PUNTUAL'}
            </span>
          )}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.375rem',
          fontSize: '0.75rem', color: GRIS,
        }}>
          <Calendar size={10} />
          {fechaStr}
          <Clock size={10} style={{ marginLeft: '0.375rem' }} />
          {horaStr}
        </div>
      </div>

      {/* Método */}
      <div style={{
        fontSize: '0.625rem',
        color: item.metodo === 'qr' ? AZUL : GRIS,
        fontWeight: 700,
        padding: '0.25rem 0.5rem',
        background: item.metodo === 'qr' ? 'rgba(0, 157, 213, 0.1)' : '#F0F2F4',
        borderRadius: 6,
        flexShrink: 0,
      }}>
        {item.metodo.toUpperCase()}
      </div>
    </div>
  )
}

// ============================================================
// Helpers
// ============================================================
function formatearFecha(iso: string): string {
  const d = new Date(iso)
  const fecha = d.toLocaleDateString('es-GT', {
    timeZone: 'America/Guatemala',
    day: '2-digit', month: 'long', year: 'numeric',
  })
  const hora = d.toLocaleTimeString('es-GT', {
    timeZone: 'America/Guatemala',
    hour: '2-digit', minute: '2-digit',
    hour12: true,
  })
  return `${fecha} a las ${hora}`
}
