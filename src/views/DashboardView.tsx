'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { apiFetch } from '@/lib/api-client'
import { useWebSocket } from '@/lib/useWebSocket'
import type { DashboardStats } from '@/lib/types'
import {
  Users, UserCheck, UserX, Percent, RefreshCw, LogIn, LogOut,
  CalendarDays, GraduationCap, Clock, ChevronDown, Bell, BellRing,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const PIE_COLORS = ['#009DD5', '#5AB24B', '#000000', '#4DBBE5', '#8FCB82', '#000000']

export function DashboardView() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pulse, setPulse] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<string | null>(null)
  const [alertasInasistencia, setAlertasInasistencia] = useState<any[]>([])
  const loadRef = useRef<() => void>(() => {})

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<DashboardStats>('/api/estudiantes?stats=dashboard')
      setStats(data)
    } catch (err: any) {
      setError(err?.error || 'Error cargando estadísticas')
    } finally {
      setLoading(false)
    }
  }, [])

  loadRef.current = load

  useEffect(() => { load() }, [load])

  // Cargar alertas de inasistencia
  const loadAlertas = useCallback(async () => {
    try {
      const data = await apiFetch<any[]>('/api/reportes/alertas-inasistencia')
      setAlertasInasistencia(data)
    } catch {
      // silencioso
    }
  }, [])

  useEffect(() => { loadAlertas() }, [loadAlertas])

  // WebSocket: escuchar registro de asistencias en tiempo real
  useWebSocket('asistencia:registrada', (data) => {
    // Animación de pulso
    setPulse(true)
    setTimeout(() => setPulse(false), 1500)

    // Recargar datos del dashboard
    loadRef.current()

    // Actualizar timestamp
    const ahora = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    setLastUpdate(`${data.nombre} ${data.apellido} - ${data.tipo} - ${ahora}`)
  })

  function formatDateTime(iso: string) {
    const d = new Date(iso)
    return d.toLocaleString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true,
    })
  }

  if (loading && !stats) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
        <RefreshCw size={28} className="spin" style={{ color: '#009DD5' }} />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="glass-card" style={{ padding: '1rem', color: '#DC3545' }}>{error}</div>
      </div>
    )
  }

  if (!stats) return null

  const periodo = new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

  return (
    <div style={{ padding: '2rem' }} className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#000000', margin: 0, letterSpacing: '-0.025em' }}>
              Panel de Control
            </h1>
            {/* Indicador de tiempo real */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.25rem 0.625rem', borderRadius: 12,
              background: pulse ? 'rgba(90, 178, 75, 0.15)' : 'rgba(0, 157, 213, 0.08)',
              border: `1px solid ${pulse ? '#5AB24B' : 'rgba(0, 157, 213, 0.2)'}`,
              fontSize: '0.6875rem', fontWeight: 700, color: pulse ? '#5AB24B' : '#009DD5',
              transition: 'all 0.3s ease',
              transform: pulse ? 'scale(1.05)' : 'scale(1)',
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: pulse ? '#5AB24B' : '#009DD5',
                animation: pulse ? 'pulse-glow 0.8s ease' : 'none',
              }} />
              {pulse ? 'Actualizando...' : 'En vivo'}
            </div>
          </div>
          <p style={{ fontSize: '0.875rem', color: '#706F6F', margin: '0.375rem 0 0', textTransform: 'capitalize' }}>
            Resumen de actividad — {periodo}
          </p>
          {lastUpdate && (
            <p style={{ fontSize: '0.75rem', color: '#5AB24B', margin: '0.25rem 0 0', fontWeight: 500 }}>
              Última actualización: {lastUpdate}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {/* Botón de alertas */}
          {alertasInasistencia.length > 0 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.5rem 0.875rem', borderRadius: 10,
              background: 'rgba(220, 53, 69, 0.08)',
              border: '1px solid rgba(220, 53, 69, 0.2)',
              color: '#DC3545', fontSize: '0.8125rem', fontWeight: 700,
              cursor: 'pointer',
            }} title="Estudiantes con inasistencia prolongada">
              <BellRing size={16} />
              {alertasInasistencia.length} alerta{alertasInasistencia.length !== 1 ? 's' : ''}
            </div>
          )}
          <button className="btn-blue" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.125rem' }}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span style={{ fontSize: '0.875rem' }}>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Panel de alertas de inasistencia */}
      {alertasInasistencia.length > 0 && (
        <div className="glass-card" style={{
          padding: '1rem 1.25rem', marginBottom: '1.5rem',
          borderLeft: '4px solid #DC3545',
          background: 'rgba(220, 53, 69, 0.03)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <BellRing size={18} style={{ color: '#DC3545' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#DC3545' }}>
              Alertas de Inasistencia ({alertasInasistencia.length})
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {alertasInasistencia.slice(0, 6).map((a, i) => (
              <div key={i} style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                padding: '0.25rem 0.625rem', borderRadius: 8,
                background: 'rgba(220, 53, 69, 0.06)',
                border: '1px solid rgba(220, 53, 69, 0.15)',
                fontSize: '0.75rem', color: '#000000',
              }}>
                <span style={{ fontWeight: 600 }}>{a.nombre} {a.apellido}</span>
                <span style={{ color: '#DC3545', fontWeight: 700 }}>({a.diasAusente}d)</span>
              </div>
            ))}
            {alertasInasistencia.length > 6 && (
              <span style={{ fontSize: '0.75rem', color: '#706F6F', padding: '0.25rem 0.5rem' }}>
                +{alertasInasistencia.length - 6} más...
              </span>
            )}
          </div>
        </div>
      )}

      {/* KPIs interactivos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <InteractiveKpi
          icon={<Users size={22} />}
          label="Total Estudiantes"
          value={stats.totalEstudiantes}
          color="#009DD5"
          accentLine="rgba(0, 157, 213, 0.4)"
          expandContent={
            <KpiList
              title="Estudiantes Activos"
              items={stats.listaEstudiantes.map(e => ({ id: e.id, primary: `${e.nombre} ${e.apellido}`, secondary: e.carrera, badge: e.carnet }))}
              emptyText="No hay estudiantes activos"
              maxItems={15}
            />
          }
        />
        <InteractiveKpi
          icon={<UserCheck size={22} />}
          label="Presentes Hoy"
          value={stats.presentesHoy}
          color="#5AB24B"
          accentLine="rgba(90, 178, 75, 0.4)"
          expandContent={
            <KpiList
              title="Estudiantes Presentes"
              items={stats.listaPresentes.map(e => ({ id: e.id, primary: `${e.nombre} ${e.apellido}`, secondary: e.carrera, badge: e.carnet }))}
              emptyText="No hay estudiantes presentes hoy"
              maxItems={15}
            />
          }
        />
        <InteractiveKpi
          icon={<UserX size={22} />}
          label="Ausentes Hoy"
          value={stats.ausentesHoy}
          color="#DC3545"
          accentLine="rgba(220, 53, 69, 0.4)"
          expandContent={
            <KpiList
              title="Estudiantes Ausentes"
              items={stats.listaAusentes.map(e => ({ id: e.id, primary: `${e.nombre} ${e.apellido}`, secondary: e.carrera, badge: e.carnet }))}
              emptyText="No hay estudiantes ausentes"
              maxItems={15}
            />
          }
        />

        {/* KPI Tasa de Asistencia con detalle por carrera */}
        <InteractiveKpi
          icon={<Percent size={22} />}
          label="Tasa de Asistencia"
          value={stats.porcentajeAsistencia}
          suffix="%"
          color="#E67E22"
          accentLine="rgba(230, 126, 34, 0.4)"
          progressValue={stats.porcentajeAsistencia}
          progressColor="linear-gradient(90deg, #E67E22, #B5720F)"
          expandContent={
            <div>
              <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#706F6F', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.625rem' }}>
                Desglose por Carrera
              </div>
              {stats.tasaPorCarrera.length === 0 ? (
                <div style={{ fontSize: '0.8125rem', color: '#706F6F', textAlign: 'center', padding: '1rem' }}>Sin datos</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {stats.tasaPorCarrera.map((tc, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#000000', flex: '1', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {tc.carrera}
                      </span>
                      <div style={{ flex: '1.5', maxWidth: 120 }}>
                        <div className="progress-bar-track" style={{ height: 6 }}>
                          <div className="progress-bar-fill" style={{
                            width: `${tc.porcentaje}%`,
                            background: tc.porcentaje >= 80 ? 'linear-gradient(90deg, #5AB24B, #3F8A33)' : tc.porcentaje >= 60 ? 'linear-gradient(90deg, #E67E22, #B5720F)' : 'linear-gradient(90deg, #DC3545, #B02A37)',
                          }} />
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#000000', minWidth: 35, textAlign: 'right' }}>
                        {tc.porcentaje}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          }
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1.5rem', marginBottom: '2rem' }} className="charts-grid">
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
            <CalendarDays size={18} style={{ color: '#009DD5' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#000000', margin: 0 }}>Asistencia Semanal</h3>
            <span style={{ fontSize: '0.75rem', color: '#706F6F', marginLeft: 'auto' }}>Entradas</span>
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.asistenciaSemanal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E0E2E5" vertical={false} />
                <XAxis dataKey="dia" stroke="#706F6F" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#706F6F" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #D0D3D6', borderRadius: 8, color: '#000000', fontSize: 12 }} cursor={{ fill: 'rgba(0, 157, 213, 0.08)' }} />
                <Bar dataKey="cantidad" fill="rgba(0, 157, 213, 0.5)" stroke="#009DD5" strokeWidth={1.5} radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
            <GraduationCap size={18} style={{ color: '#009DD5' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#000000', margin: 0 }}>Distribución por Carrera</h3>
          </div>
          {stats.distribucionCarreras.length === 0 ? (
            <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#706F6F', fontSize: '0.875rem' }}>Sin datos disponibles</div>
          ) : (
            <div style={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.distribucionCarreras} dataKey="cantidad" nameKey="carrera" cx="50%" cy="50%" outerRadius={95} innerRadius={50} paddingAngle={2}>
                    {stats.distribucionCarreras.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} fillOpacity={0.7} stroke={PIE_COLORS[idx % PIE_COLORS.length]} strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 11, color: '#706F6F' }} formatter={(value) => <span style={{ color: '#706F6F' }}>{value}</span>} />
                  <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #D0D3D6', borderRadius: 8, color: '#000000', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Tabla últimos registros */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Clock size={18} style={{ color: '#009DD5' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#000000', margin: 0 }}>Últimos Registros de Asistencia</h3>
          </div>
          <button className="btn-blue" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem' }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Actualizar
          </button>
        </div>

        {stats.ultimosRegistros.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: '#706F6F', fontSize: '0.875rem' }}>No hay registros recientes</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead><tr><th>Carnet</th><th>Nombre Completo</th><th>Carrera</th><th>Acción</th><th style={{ textAlign: 'right' }}>Fecha y Hora</th></tr></thead>
              <tbody>
                {stats.ultimosRegistros.map(r => (
                  <tr key={r.id}>
                    <td><span className="badge badge-carnet">{r.carnet}</span></td>
                    <td style={{ color: '#000000', fontWeight: 500 }}>{r.nombre_completo}</td>
                    <td style={{ color: '#706F6F' }}>{r.carrera}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        {r.tipo === 'entrada' ? (
                          <span className="badge badge-entrada" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><LogIn size={12} /> Entrada</span>
                        ) : (
                          <span className="badge badge-salida" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><LogOut size={12} /> Salida</span>
                        )}
                        {(r as any).puntualidad === 'tardia' && (
                          <span className="badge badge-tardia" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem' }}>TARDÍA</span>
                        )}
                        {(r as any).puntualidad === 'puntual' && r.tipo === 'entrada' && (
                          <span className="badge badge-puntual" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem' }}>PUNTUAL</span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#706F6F', textAlign: 'right', fontFamily: 'Courier New, monospace' }}>{formatDateTime(r.fecha_hora)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          :global(.charts-grid) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

/* ============================================================
   InteractiveKpi — KPI que despliega contenido al hover
   ============================================================ */
function InteractiveKpi({ icon, label, value, suffix, color, accentLine, progressValue, progressColor, expandContent }: {
  icon: React.ReactNode
  label: string
  value: number
  suffix?: string
  color: string
  accentLine: string
  progressValue?: number
  progressColor?: string
  expandContent: React.ReactNode
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="glass-card"
      style={{
        padding: '1.75rem', position: 'relative', overflow: 'hidden',
        transition: 'all 0.3s ease',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? `0 8px 30px ${color}33` : '0 2px 8px rgba(0,0,0,0.08)',
        cursor: 'pointer',
      }}
    >
      {/* Línea de acento superior que aparece al hover */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: color, opacity: hovered ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }} />

      {/* Línea de acento inferior */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${accentLine}, transparent)`,
      }} />

      {/* Header del KPI */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: `${color}14`,
          border: `1px solid ${color}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color,
          transition: 'transform 0.3s ease',
          transform: hovered ? 'scale(1.1)' : 'scale(1)',
        }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{
            fontSize: '0.6875rem', color: '#706F6F', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            {label}
          </span>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            fontSize: '0.6875rem', color: color, fontWeight: 600,
            opacity: hovered ? 1 : 0,
            transition: 'opacity 0.3s ease',
            marginTop: '0.125rem',
          }}>
            <ChevronDown size={10} />
            Pasa el mouse para ver detalle
          </div>
        </div>
      </div>

      {/* Número principal */}
      <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#000000', lineHeight: 1, marginBottom: '0.75rem' }}>
        {value}{suffix && <span style={{ fontSize: '1.5rem', color: '#706F6F', marginLeft: '0.125rem' }}>{suffix}</span>}
      </div>

      {/* Barra de progreso (solo si hay progressValue) */}
      {progressValue !== undefined && progressColor && (
        <div className="progress-bar-track" style={{ height: 6, marginBottom: '0.75rem' }}>
          <div className="progress-bar-fill" style={{ width: `${progressValue}%`, background: progressColor }} />
        </div>
      )}

      {/* Contenido expandible — aparece al hover */}
      <div style={{
        maxHeight: hovered ? '320px' : '0px',
        overflow: 'hidden',
        transition: 'max-height 0.4s ease, opacity 0.3s ease',
        opacity: hovered ? 1 : 0,
      }}>
        <div style={{
          borderTop: '1px solid #E0E2E5',
          paddingTop: '0.75rem',
          marginTop: '0.5rem',
        }}>
          {expandContent}
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   KpiList — Lista desplazable de estudiantes para KPIs
   ============================================================ */
function KpiList({ title, items, emptyText, maxItems = 15 }: {
  title: string
  items: { id: number; primary: string; secondary: string; badge: string }[]
  emptyText: string
  maxItems?: number
}) {
  if (items.length === 0) {
    return <div style={{ fontSize: '0.8125rem', color: '#706F6F', textAlign: 'center', padding: '1rem' }}>{emptyText}</div>
  }

  const visible = items.slice(0, maxItems)
  const remaining = items.length - visible.length

  return (
    <div>
      <div style={{
        fontSize: '0.6875rem', fontWeight: 700, color: '#706F6F',
        textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem',
      }}>
        {title} ({items.length})
      </div>
      <div style={{ maxHeight: 220, overflowY: 'auto' }} className="scroll-area">
        {visible.map(item => (
          <div key={item.id} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.375rem 0.5rem', borderRadius: 6,
            borderBottom: '1px solid #F0F2F4',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#F5F7FA' }}
          onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}
          >
            <span className="badge badge-carnet" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem', flexShrink: 0 }}>
              {item.badge}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#000000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.primary}
              </div>
              <div style={{ fontSize: '0.625rem', color: '#706F6F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.secondary}
              </div>
            </div>
          </div>
        ))}
      </div>
      {remaining > 0 && (
        <div style={{ fontSize: '0.6875rem', color: '#706F6F', textAlign: 'center', marginTop: '0.5rem', fontWeight: 600 }}>
          +{remaining} más...
        </div>
      )}
    </div>
  )
}
