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
      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#000000', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
        <FolderClock size={26} className="" />
        Reportes de Asistencia
      </h1>
      <p style={{ fontSize: '0.875rem', color: '#000000', margin: '0 0 1.5rem' }}>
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
        borderBottom: active ? '2px solid #009DD5' : '2px solid transparent',
        color: active ? '#009DD5' : '#000000',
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

  async function exportXLSX() {
    if (data.length === 0) return
    try {
      const { exportToXLSX } = await import('@/lib/export-xlsx')
      const entradas = data.filter(r => r.tipo === 'entrada').length
      const salidas = data.filter(r => r.tipo === 'salida').length
      const fechaDesc = fechaInicio || fechaFin
        ? `Periodo: ${fechaInicio || 'Inicio'} al ${fechaFin || 'Fin'}`
        : `Fecha: ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}`
      await exportToXLSX({
        title: 'Reporte General de Asistencia',
        subtitle: fechaDesc,
        sheetName: 'Reporte General',
        fileName: 'Reporte_Asistencia_General',
        columns: [
          { header: 'Carnet', key: 'carnet', width: 18 },
          { header: 'Nombre', key: 'nombre', width: 18 },
          { header: 'Apellido', key: 'apellido', width: 18 },
          { header: 'Carrera', key: 'carrera', width: 28 },
          { header: 'Tipo', key: 'tipo', width: 12, align: 'center' },
          { header: 'Método', key: 'metodo', width: 12, align: 'center' },
          { header: 'Estado', key: 'estado', width: 12, align: 'center' },
          { header: 'Fecha y Hora', key: 'fecha_hora', width: 24 },
        ],
        data: data.map(r => ({
          carnet: r.carnet,
          nombre: r.nombre,
          apellido: r.apellido,
          carrera: r.carrera,
          tipo: r.tipo,
          metodo: r.metodo,
          estado: 'exitoso',
          fecha_hora: r.fecha_hora,
        })),
        summaryStats: [
          { label: 'Entradas', value: entradas, color: '3F8A33' },
          { label: 'Salidas', value: salidas, color: '007BA8' },
          { label: 'Total', value: data.length, color: '4A4949' },
        ],
      })
    } catch (err: any) {
      console.error('Error exportando XLSX:', err)
      alert('Error al generar el archivo Excel. Inténtalo de nuevo.')
    }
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
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#000000', marginBottom: '0.25rem' }}>Fecha Inicio</label>
          <input type="date" className="input-glass" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} style={{ width: 'auto' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#000000', marginBottom: '0.25rem' }}>Fecha Fin</label>
          <input type="date" className="input-glass" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} style={{ width: 'auto' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#000000', marginBottom: '0.25rem' }}>Carrera</label>
          <select className="input-glass" style={{ width: 'auto', minWidth: 180 }} value={carrera} onChange={(e) => setCarrera(e.target.value)}>
            <option value="todas">Todas</option>
            {CARRERAS_DISPONIBLES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: '#000000', marginBottom: '0.25rem' }}>Tipo</label>
          <select className="input-glass" style={{ width: 'auto', minWidth: 140 }} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="entrada">Entradas</option>
            <option value="salida">Salidas</option>
          </select>
        </div>
        <button className="btn-primary" onClick={consultar} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Search size={16} /> Consultar
        </button>
        <button className="btn-blue" onClick={exportXLSX} disabled={data.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Download size={16} /> Exportar Excel
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#E57373' }}>{error}</div>
      )}

      <div className="glass-card" style={{ padding: '1.25rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : data.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>No hay registros para los filtros seleccionados</div>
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
                    <td style={{ fontSize: '0.8125rem', color: '#000000' }}>{formatDateTime(r.fecha_hora)}</td>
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

  async function exportXLSX() {
    if (filtered.length === 0) return
    try {
      const { exportToXLSX } = await import('@/lib/export-xlsx')
      const promedio = filtered.length > 0
        ? Math.round(filtered.reduce((sum, r) => sum + r.porcentaje, 0) / filtered.length)
        : 0
      await exportToXLSX({
        title: 'Reporte de Porcentaje de Asistencia',
        subtitle: `Días de clase totales: ${totalDiasClase}`,
        sheetName: 'Porcentaje Asistencia',
        fileName: 'Reporte_Porcentaje_Asistencia',
        columns: [
          { header: 'Carnet', key: 'carnet', width: 18 },
          { header: 'Nombre Completo', key: 'nombre_completo', width: 28 },
          { header: 'Carrera', key: 'carrera', width: 28 },
          { header: 'Estado', key: 'estado', width: 14, align: 'center' },
          { header: 'Asistencias', key: 'asistencias', width: 14, align: 'center' },
          { header: 'Días Totales', key: 'totalDiasClase', width: 14, align: 'center' },
          { header: 'Porcentaje', key: 'porcentaje', width: 14, align: 'right' },
        ],
        data: filtered.map(r => ({
          carnet: r.carnet,
          nombre_completo: r.nombre_completo,
          carrera: r.carrera,
          estado: r.estado,
          asistencias: r.asistencias,
          totalDiasClase: r.totalDiasClase,
          porcentaje: r.porcentaje,
        })),
        summaryStats: [
          { label: 'Estudiantes', value: filtered.length, color: '007BA8' },
          { label: 'Días de Clase', value: totalDiasClase, color: '4A4949' },
          { label: 'Promedio', value: `${promedio}%`, color: '3F8A33' },
        ],
      })
    } catch (err: any) {
      console.error('Error exportando XLSX:', err)
      alert('Error al generar el archivo Excel. Inténtalo de nuevo.')
    }
  }

  function porcentajeColor(p: number) {
    if (p >= 80) return 'linear-gradient(90deg, #5AB24B, #3F8A33)'
    if (p >= 60) return 'linear-gradient(90deg, #E67E22, #B5720F)'
    return 'linear-gradient(90deg, #DC3545, #B02A37)'
  }

  return (
    <>
      <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 400 }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#000000' }} />
          <input className="input-glass" placeholder="Buscar por carnet, nombre o carrera..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: '2.25rem' }} />
        </div>
        <div style={{ fontSize: '0.8125rem', color: '#000000' }}>
          Días de clase totales: <strong style={{ color: '#000000' }}>{totalDiasClase}</strong>
        </div>
        <button className="btn-blue" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Recargar
        </button>
        <button className="btn-blue" onClick={exportXLSX} disabled={data.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Download size={16} /> Exportar Excel
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#E57373' }}>{error}</div>
      )}

      <div className="glass-card" style={{ padding: '1.25rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>No hay estudiantes para mostrar</div>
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
                    <td style={{ textAlign: 'center', fontWeight: 600, color: '#000000' }}>{r.asistencias}</td>
                    <td style={{ textAlign: 'center', color: '#000000' }}>{r.totalDiasClase}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="progress-bar-track" style={{ flex: 1 }}>
                          <div className="progress-bar-fill" style={{ width: `${Math.min(r.porcentaje, 100)}%`, background: porcentajeColor(r.porcentaje) }} />
                        </div>
                        <span style={{ fontWeight: 600, color: '#000000', fontSize: '0.8125rem', minWidth: 40, textAlign: 'right' }}>{r.porcentaje}%</span>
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
