'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { DashboardStats } from '@/lib/types'
import { Users, CheckCircle, XCircle, TrendingUp, RefreshCw, LogIn, LogOut } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4']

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
        <RefreshCw size={28} className="spin text-blue-400" />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="glass-card" style={{ padding: '1rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {error}
        </div>
      </div>
    )
  }

  if (!stats) return null

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📊 Panel de Control Administrativo
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', margin: '0.25rem 0 0' }}>
            Resumen general del sistema de asistencia
          </p>
        </div>
        <button className="btn-secondary" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <StatCard
          icon={<Users size={20} />}
          label="Total Estudiantes"
          value={stats.totalEstudiantes}
          color="#3b82f6"
          glowColor="rgba(59, 130, 246, 0.15)"
        />
        <StatCard
          icon={<CheckCircle size={20} />}
          label="Presentes Hoy"
          value={stats.presentesHoy}
          color="#10b981"
          glowColor="rgba(16, 185, 129, 0.15)"
        />
        <StatCard
          icon={<XCircle size={20} />}
          label="Ausentes Hoy"
          value={stats.ausentesHoy}
          color="#ef4444"
          glowColor="rgba(239, 68, 68, 0.15)"
        />
        <div
          className="glass-card"
          style={{ padding: '1.25rem', boxShadow: '0 8px 25px rgba(245, 158, 11, 0.15)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: 36, height: 36, borderRadius: 8,
                background: 'rgba(245, 158, 11, 0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#f59e0b',
              }}
            >
              <TrendingUp size={20} />
            </div>
            <span style={{ fontSize: '0.8125rem', color: '#94a3b8', fontWeight: 500 }}>Tasa de Asistencia</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.5rem' }}>
            {stats.porcentajeAsistencia}%
          </div>
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{
                width: `${stats.porcentajeAsistencia}%`,
                background: 'linear-gradient(90deg, #f59e0b, #eab308)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Charts grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
        className="charts-grid"
      >
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#f8fafc', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📅 Asistencia Semanal (Entradas)
          </h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.asistenciaSemanal}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                <XAxis dataKey="dia" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: 8,
                    color: '#f8fafc',
                  }}
                  cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                />
                <Bar
                  dataKey="cantidad"
                  fill="rgba(59, 130, 246, 0.45)"
                  stroke="#3b82f6"
                  strokeWidth={1.5}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#f8fafc', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🎓 Distribución por Carrera
          </h3>
          {stats.distribucionCarreras.length === 0 ? (
            <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '0.875rem' }}>
              Sin datos
            </div>
          ) : (
            <div style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.distribucionCarreras}
                    dataKey="cantidad"
                    nameKey="carrera"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    paddingAngle={2}
                  >
                    {stats.distribucionCarreras.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} fillOpacity={0.65} stroke={PIE_COLORS[idx % PIE_COLORS.length]} strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Legend
                    wrapperStyle={{ fontSize: 11, color: '#94a3b8' }}
                    formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: 8,
                      color: '#f8fafc',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent registrations table */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#f8fafc', margin: 0 }}>
            🕒 Últimos Registros de Asistencia
          </h3>
          <button className="btn-secondary" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            Actualizar
          </button>
        </div>

        {stats.ultimosRegistros.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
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
                  <th>Fecha y Hora</th>
                </tr>
              </thead>
              <tbody>
                {stats.ultimosRegistros.map((r) => (
                  <tr key={r.id}>
                    <td><span className="badge badge-carnet">{r.carnet}</span></td>
                    <td>{r.nombre_completo}</td>
                    <td>{r.carrera}</td>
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
                    <td style={{ fontSize: '0.8125rem', color: '#94a3b8' }}>{formatDateTime(r.fecha_hora)}</td>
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

function StatCard({ icon, label, value, color, glowColor }: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
  glowColor: string
}) {
  return (
    <div className="glass-card" style={{ padding: '1.25rem', boxShadow: `0 8px 25px ${glowColor}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
        <div
          style={{
            width: 36, height: 36, borderRadius: 8,
            background: `${color}22`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color,
          }}
        >
          {icon}
        </div>
        <span style={{ fontSize: '0.8125rem', color: '#94a3b8', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#f8fafc' }}>{value}</div>
    </div>
  )
}
