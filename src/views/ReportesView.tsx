'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { ReportePorcentajeItem } from '@/lib/types'
import { CARRERAS_DISPONIBLES } from '@/lib/types'
import { Search, RefreshCw, Download, LogIn, LogOut, FolderClock, Clock, BarChart3 } from 'lucide-react'

interface ReporteGeneralItem {
  id: number
  carnet: string
  tipo: string
  metodo: string
  estado: string
  fecha_hora: string
  nombre: string
  apellido: string
  carrera: string
}

export function ReportesView() {
  const [tab, setTab] = useState<'general' | 'porcentaje'>('general')

  return (
    <div style={{ padding: '2rem' }} className="fade-in">
      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#f8fafc', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
        <FolderClock size={26} className="text-blue-400" />
        Reportes de Asistencia
      </h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 1.5rem' }}>
        Consulta y exporta reportes de asistencia
      </p>

      {/* Tab buttons */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <TabButton active={tab === 'general'} onClick={() => setTab('general')} icon={<Clock size={14} />}>Historial General</TabButton>
        <TabButton active={tab === 'porcentaje'} onClick={() => setTab('porcentaje')} icon={<BarChart3 size={14} />}>Porcentaje por Estudiante</TabButton>
      </div>

      {tab === 'general' ? <GeneralReport /> : <PorcentajeReport />}
    </div>
  )
}

function TabButton({ active, onClick, children, icon }: { active: boolean; onClick: () => void; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '0.625rem 1rem',
        background: 'transparent',
        border: 'none',
        borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent',
        color: active ? '#3b82f6' : '#94a3b8',
        fontWeight: 600,
        cursor: 'pointer',
        fontSize: '0.875rem',
        transition: 'color 0.2s',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
      }}
    >
      {icon}
      {children}
    </button>
  )
}

function GeneralReport() {
  const today = new Date().toISOString().slice(0, 10)
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [carrera, setCarrera] = useState('todas')
  const [tipo, setTipo] = useState('todos')
  const [data, setData] = useState<ReporteGeneralItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const consultar = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (fechaInicio) params.set('fechaInicio', fechaInicio)
      if (fechaFin) params.set('fechaFin', fechaFin)
      if (carrera !== 'todas') params.set('carrera', carrera)
      if (tipo !== 'todos') params.set('tipo', tipo)
      const res = await apiFetch<ReporteGeneralItem[]>(`/api/asistencias/reportes/general?${params.toString()}`)
      setData(res)
    } catch (err: any) {
      setError(err?.error || 'Error consultando reporte')
    } finally {
      setLoading(false)
    }
  }, [fechaInicio, fechaFin, carrera, tipo])

  useEffect(() => {
    consultar()
  }, [consultar])

  function exportCSV() {
    const headers = ['Carnet', 'Nombre', 'Apellido', 'Carrera', 'Tipo', 'Método', 'Estado', 'Fecha y Hora']
    const rows = data.map((r) => [
      r.carnet, r.nombre, r.apellido, r.carrera, r.tipo, r.metodo, r.estado,
      new Date(r.fecha_hora).toLocaleString('es-ES'),
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'reporte_asistencia_general.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function formatDateTime(iso: string) {
    const d = new Date(iso)
    return d.toLocaleString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
    })
  }

  return (
    <>
      <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Fecha Inicio</label>
          <input type="date" className="input-glass" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} style={{ width: 'auto' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Fecha Fin</label>
          <input type="date" className="input-glass" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} style={{ width: 'auto' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Carrera</label>
          <select className="input-glass" style={{ width: 'auto', minWidth: 180 }} value={carrera} onChange={(e) => setCarrera(e.target.value)}>
            <option value="todas">Todas</option>
            {CARRERAS_DISPONIBLES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Tipo</label>
          <select className="input-glass" style={{ width: 'auto', minWidth: 140 }} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="entrada">Entradas</option>
            <option value="salida">Salidas</option>
          </select>
        </div>
        <button className="btn-primary" onClick={consultar} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Search size={16} /> Consultar
        </button>
        <button className="btn-secondary" onClick={exportCSV} disabled={data.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#f87171' }}>{error}</div>
      )}

      <div className="glass-card" style={{ padding: '1.25rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : data.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No hay registros para los filtros seleccionados</div>
        ) : (
          <div style={{ overflowX: 'auto', maxHeight: 480, overflowY: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Estudiante</th>
                  <th>Carrera</th>
                  <th>Tipo</th>
                  <th>Fecha y Hora</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.id}>
                    <td><span className="badge badge-carnet">{r.carnet}</span></td>
                    <td>{r.apellido}, {r.nombre}</td>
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
    </>
  )
}

function PorcentajeReport() {
  const [data, setData] = useState<ReportePorcentajeItem[]>([])
  const [totalDiasClase, setTotalDiasClase] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiFetch<{ totalDiasClase: number; reporte: ReportePorcentajeItem[] }>('/api/reportes/porcentajes')
      setTotalDiasClase(res.totalDiasClase)
      setData(res.reporte)
    } catch (err: any) {
      setError(err?.error || 'Error cargando reporte')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = data.filter((r) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return r.carnet.toLowerCase().includes(q) || r.nombre_completo.toLowerCase().includes(q) || r.carrera.toLowerCase().includes(q)
  })

  function exportCSV() {
    const headers = ['Carnet', 'Nombre Completo', 'Carrera', 'Estado', 'Asistencias', 'Días Totales', 'Porcentaje']
    const rows = filtered.map((r) => [r.carnet, r.nombre_completo, r.carrera, r.estado, r.asistencias, r.totalDiasClase, `${r.porcentaje}%`])
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'reporte_porcentaje_asistencia.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function porcentajeColor(p: number) {
    if (p >= 80) return 'linear-gradient(90deg, #10b981, #059669)'
    if (p >= 60) return 'linear-gradient(90deg, #f59e0b, #eab308)'
    return 'linear-gradient(90deg, #ef4444, #dc2626)'
  }

  return (
    <>
      <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 400 }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input className="input-glass" placeholder="Buscar por carnet, nombre o carrera..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: '2.25rem' }} />
        </div>
        <div style={{ fontSize: '0.8125rem', color: '#94a3b8' }}>
          Días de clase totales: <strong style={{ color: '#f8fafc' }}>{totalDiasClase}</strong>
        </div>
        <button className="btn-secondary" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Recargar
        </button>
        <button className="btn-secondary" onClick={exportCSV} disabled={data.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#f87171' }}>{error}</div>
      )}

      <div className="glass-card" style={{ padding: '1.25rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No hay estudiantes para mostrar</div>
        ) : (
          <div style={{ overflowX: 'auto', maxHeight: 480, overflowY: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Nombre Completo</th>
                  <th>Carrera</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'center' }}>Asistencias</th>
                  <th style={{ textAlign: 'center' }}>Días Totales</th>
                  <th style={{ minWidth: 200 }}>Porcentaje de Asistencia</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td><span className="badge badge-carnet">{r.carnet}</span></td>
                    <td>{r.nombre_completo}</td>
                    <td>{r.carrera}</td>
                    <td><span className={`badge badge-${r.estado}`}>{r.estado}</span></td>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: '#f8fafc' }}>{r.asistencias}</td>
                    <td style={{ textAlign: 'center', color: '#94a3b8' }}>{r.totalDiasClase}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="progress-bar-track" style={{ flex: 1 }}>
                          <div className="progress-bar-fill" style={{ width: `${Math.min(r.porcentaje, 100)}%`, background: porcentajeColor(r.porcentaje) }} />
                        </div>
                        <span style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.8125rem', minWidth: 40, textAlign: 'right' }}>{r.porcentaje}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
