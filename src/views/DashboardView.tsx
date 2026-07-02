'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { DashboardStats } from '@/lib/types'
import {
  Users, UserCheck, UserX, Percent, RefreshCw, LogIn, LogOut,
  CalendarDays, GraduationCap, Clock,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const PIE_COLORS = ['#009DD5', '#5AB24B', '#706F6F', '#4DBBE5', '#8FCB82', '#A8A7A7']

// Paleta corporativa
const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const GRIS = '#706F6F'
const GRIS_OSCURO = '#4A4949'

export function DashboardView() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  useEffect(() => {
    load()
  }, [load])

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
        <RefreshCw size={28} className="spin " />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="glass-card" style={{ padding: '1rem', color: '#E57373', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {error}
        </div>
      </div>
    )
  }

  if (!stats) return null

  // Periodo actual para el subtítulo
  const periodo = new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

  return (
    <div style={{ padding: '2rem' }} className="fade-in">
      {/* Encabezado limpio y espacioso */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#2C2C2C', margin: 0, letterSpacing: '-0.025em' }}>
            Panel de Control
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#706F6F', margin: '0.375rem 0 0', textTransform: 'capitalize' }}>
            Resumen de actividad — {periodo}
          </p>
        </div>
        <button
          className="btn-secondary"
          onClick={load}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.125rem' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          <span style={{ fontSize: '0.875rem' }}>Actualizar</span>
        </button>
      </div>

      {/* KPIs rediseñados: padding 1.75rem, número 2.5rem, icono 48x48 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem',
        }}
      >
        <KpiCard
          icon={<Users size={22} />}
          label="Total Estudiantes"
          value={stats.totalEstudiantes}
          color="#009DD5"
          accentLine="rgba(59, 130, 246, 0.4)"
        />
        <KpiCard
          icon={<UserCheck size={22} />}
          label="Presentes Hoy"
          value={stats.presentesHoy}
          color="#5AB24B"
          accentLine="rgba(16, 185, 129, 0.4)"
        />
        <KpiCard
          icon={<UserX size={22} />}
          label="Ausentes Hoy"
          value={stats.ausentesHoy}
          color="#DC3545"
          accentLine="rgba(239, 68, 68, 0.4)"
        />

        {/* KPI Tasa de Asistencia con barra de progreso */}
        <div
          className="glass-card"
          style={{
            padding: '1.75rem',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Línea de acento inferior */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
            background: 'linear-gradient(90deg, #E67E22, transparent)',
          }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
            <div
              style={{
                width: 48, height: 48, borderRadius: 12,
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#E67E22',
              }}
            >
              <Percent size={22} />
            </div>
            <span style={{
              fontSize: '0.6875rem', color: '#706F6F', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.08em',
            }}>
              Tasa de Asistencia
            </span>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#2C2C2C', marginBottom: '0.75rem', lineHeight: 1 }}>
            {stats.porcentajeAsistencia}<span style={{ fontSize: '1.5rem', color: '#706F6F', marginLeft: '0.125rem' }}>%</span>
          </div>
          <div className="progress-bar-track" style={{ height: 6 }}>
            <div
              className="progress-bar-fill"
              style={{
                width: `${stats.porcentajeAsistencia}%`,
                background: 'linear-gradient(90deg, #E67E22, #B5720F)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Gráficos: rejilla 1:1, altura 320px, padding 1.5rem */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: '1.5rem',
          marginBottom: '2rem',
        }}
        className="charts-grid"
      >
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
            <CalendarDays size={18} className="" />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2C2C2C', margin: 0 }}>
              Asistencia Semanal
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#706F6F', marginLeft: 'auto' }}>Entradas</span>
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.asistenciaSemanal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F4" vertical={false} />
                <XAxis dataKey="dia" stroke="#706F6F" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#706F6F" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid #E0E2E5',
                    borderRadius: 8,
                    color: '#2C2C2C',
                    fontSize: 12,
                  }}
                  cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }}
                />
                <Bar
                  dataKey="cantidad"
                  fill="rgba(59, 130, 246, 0.5)"
                  stroke="#009DD5"
                  strokeWidth={1.5}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
            <GraduationCap size={18} className="" />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2C2C2C', margin: 0 }}>
              Distribución por Carrera
            </h3>
          </div>
          {stats.distribucionCarreras.length === 0 ? (
            <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#706F6F', fontSize: '0.875rem' }}>
              Sin datos disponibles
            </div>
          ) : (
            <div style={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.distribucionCarreras}
                    dataKey="cantidad"
                    nameKey="carrera"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    innerRadius={50}
                    paddingAngle={2}
                  >
                    {stats.distribucionCarreras.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} fillOpacity={0.7} stroke={PIE_COLORS[idx % PIE_COLORS.length]} strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Legend
                    wrapperStyle={{ fontSize: 11, color: '#706F6F' }}
                    formatter={(value) => <span style={{ color: '#706F6F' }}>{value}</span>}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid #E0E2E5',
                      borderRadius: 8,
                      color: '#2C2C2C',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Tabla de últimos registros rediseñada */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Clock size={18} className="" />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2C2C2C', margin: 0 }}>
              Últimos Registros de Asistencia
            </h3>
          </div>
          <button
            className="btn-secondary"
            onClick={load}
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem' }}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            Actualizar
          </button>
        </div>

        {stats.ultimosRegistros.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: '#706F6F', fontSize: '0.875rem' }}>
            No hay registros recientes
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Nombre Completo</th>
                  <th>Carrera</th>
                  <th>Acción</th>
                  <th style={{ textAlign: 'right' }}>Fecha y Hora</th>
                </tr>
              </thead>
              <tbody>
                {stats.ultimosRegistros.map((r) => (
                  <tr key={r.id}>
                    <td><span className="badge badge-carnet">{r.carnet}</span></td>
                    <td style={{ color: '#2C2C2C', fontWeight: 500 }}>{r.nombre_completo}</td>
                    <td style={{ color: '#4A4949' }}>{r.carrera}</td>
                    <td>
                      {r.tipo === 'entrada' ? (
                        <span className="badge badge-entrada" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <LogIn size={12} /> Entrada
                        </span>
                      ) : (
                        <span className="badge badge-salida" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <LogOut size={12} /> Salida
                        </span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#706F6F', textAlign: 'right', fontFamily: 'Courier New, monospace' }}>
                      {formatDateTime(r.fecha_hora)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          :global(.charts-grid) {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

function KpiCard({ icon, label, value, color, accentLine }: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
  accentLine: string
}) {
  return (
    <div className="glass-card" style={{ padding: '1.75rem', position: 'relative', overflow: 'hidden' }}>
      {/* Línea de acento inferior */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${accentLine}, transparent)`,
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
        <div
          style={{
            width: 48, height: 48, borderRadius: 12,
            background: `${color}14`,
            border: `1px solid ${color}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color,
          }}
        >
          {icon}
        </div>
        <span style={{
          fontSize: '0.6875rem', color: '#706F6F', fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#2C2C2C', lineHeight: 1 }}>
        {value}
      </div>
    </div>
  )
}
