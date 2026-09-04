'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante, Asistencia } from '@/lib/types'
import {
  Zap, Search, RefreshCw, LogIn, LogOut, CheckCircle, XCircle, User, Clock,
} from 'lucide-react'

type RegistroHoy = Asistencia

export function AsistenciaRapidaView() {
  const [carnet, setCarnet] = useState('')
  const [estudiante, setEstudiante] = useState<Estudiante | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [historial, setHistorial] = useState<RegistroHoy[]>([])
  const [loadingHist, setLoadingHist] = useState(true)

  const hoy = new Date().toISOString().slice(0, 10)

  const cargarHistorial = useCallback(async () => {
    setLoadingHist(true)
    try {
      const res = await apiFetch<any[]>(`/api/asistencias/reportes/general?fechaInicio=${hoy}&fechaFin=${hoy}`)
      setHistorial(res)
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoadingHist(false)
    }
  }, [hoy])

  useEffect(() => {
    cargarHistorial()
  }, [cargarHistorial])

  async function consultarEstudiante() {
    setError('')
    setSuccess('')
    setEstudiante(null)
    if (!carnet.trim()) {
      setError('Ingrese un carnet')
      return
    }
    setBuscando(true)
    try {
      const e = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(carnet.trim())}`)
      setEstudiante(e)
      if (e.estado !== 'activo') {
        setError(`El estudiante se encuentra en estado ${e.estado.toUpperCase()}. Registro no permitido.`)
      }
    } catch (err: any) {
      setError(err?.status === 404 ? `Estudiante con carnet ${carnet} no encontrado` : (err?.error || 'Error consultando estudiante'))
    } finally {
      setBuscando(false)
    }
  }

  async function registrarAsistenciaManual(tipo: 'entrada' | 'salida') {
    if (!estudiante) return
    setError('')
    setSuccess('')
    try {
      const asistencia = await apiFetch<any>('/api/asistencias/registrar', {
        method: 'POST',
        body: JSON.stringify({ carnet: estudiante.carnet, tipo, metodo: 'manual' }),
      })
      const esTardia = asistencia.puntualidad === 'tardia'
      const horaStr = new Date(asistencia.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
      const msgPuntual = esTardia ? ' — TARDÍA' : ' — PUNTUAL'
      setSuccess(`${asistencia.tipo.toUpperCase()} registrada para ${estudiante.nombre} ${estudiante.apellido} a las ${horaStr}${msgPuntual}`)
      setCarnet('')
      setEstudiante(null)
      await cargarHistorial()
    } catch (err: any) {
      setError(err?.error || 'Error registrando asistencia')
    }
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
  }

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#000000', margin: '0 0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Zap size={28} className="" /> Registro Rápido (Manual)
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '1rem' }} className="rapida-grid">
        {/* Search card */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600, color: '#000000' }}>Buscar Estudiante</h3>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              className="input-glass"
              placeholder="Carnet (ej: EST-2026-0001)"
              value={carnet}
              onChange={(e) => setCarnet(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === 'Enter') consultarEstudiante() }}
              style={{ fontFamily: 'Courier New, monospace', flex: 1 }}
              disabled={buscando}
            />
            <button className="btn-primary" onClick={consultarEstudiante} disabled={buscando} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              {buscando ? <RefreshCw size={16} className="spin" /> : <Search size={16} />} Buscar
            </button>
          </div>

          {error && (
            <div style={{ background: 'rgba(220, 53, 69, 0.1)', border: '1px solid rgba(220, 53, 69, 0.3)', borderRadius: 8, padding: '0.625rem 0.875rem', marginBottom: '1rem', color: '#E57373', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <XCircle size={16} /> {error}
            </div>
          )}
          {success && (
            <div style={{ background: 'rgba(90, 178, 75, 0.1)', border: '1px solid rgba(90, 178, 75, 0.3)', borderRadius: 8, padding: '0.625rem 0.875rem', marginBottom: '1rem', color: '#8FCB82', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <CheckCircle size={16} /> {success}
            </div>
          )}

          {estudiante && (
            <div className="fade-in" style={{ background: 'rgba(0, 157, 213, 0.05)', borderRadius: 12, padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#000000', marginBottom: '0.75rem', fontSize: '0.8125rem' }}>
                <User size={14} /> Información del estudiante
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: '#000000', marginBottom: '0.25rem' }}>Nombre</div>
                  <div style={{ fontWeight: 600, color: '#000000' }}>{estudiante.nombre} {estudiante.apellido}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: '#000000', marginBottom: '0.25rem' }}>Carnet</div>
                  <span className="badge badge-carnet">{estudiante.carnet}</span>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: '#000000', marginBottom: '0.25rem' }}>Carrera</div>
                  <div style={{ color: '#000000' }}>{estudiante.carrera}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: '#000000', marginBottom: '0.25rem' }}>Estado</div>
                  <span className={`badge badge-${estudiante.estado}`}>{estudiante.estado}</span>
                </div>
              </div>

              {estudiante.estado === 'activo' && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button className="btn-success" onClick={() => registrarAsistenciaManual('entrada')} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
                    <LogIn size={16} /> Registrar Entrada
                  </button>
                  <button
                    onClick={() => registrarAsistenciaManual('salida')}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem',
                      background: '#FFFFFF', color: '#000000',
                      border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 8,
                      padding: '0.625rem 1.25rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(230, 126, 34, 0.5)'; (e.currentTarget as HTMLButtonElement).style.color = '#F5A623' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255, 255, 255, 0.1)'; (e.currentTarget as HTMLButtonElement).style.color = '#000000' }}
                  >
                    <LogOut size={16} /> Registrar Salida
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History card */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#000000', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} className="" /> Registros Manuales de Hoy</h3>
            <button className="btn-blue" onClick={cargarHistorial} style={{ padding: '0.375rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
              <RefreshCw size={14} className={loadingHist ? 'spin' : ''} /> Recargar
            </button>
          </div>

          {loadingHist ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>
              <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
            </div>
          ) : historial.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#000000', fontSize: '0.875rem' }}>
              No hay registros hoy
            </div>
          ) : (
            <div style={{ maxHeight: 480, overflowY: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Carnet</th>
                    <th>Tipo</th>
                    <th>Hora</th>
                    <th>Método</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.map((r) => (
                    <tr key={r.id}>
                      <td><span className="badge badge-carnet">{r.carnet}</span></td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          {r.tipo === 'entrada' ? (
                            <span className="badge badge-entrada">Entrada</span>
                          ) : (
                            <span className="badge badge-salida">Salida</span>
                          )}
                          {(r as any).puntualidad === 'tardia' && (
                            <span className="badge badge-tardia" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem' }}>TARDÍA</span>
                          )}
                          {(r as any).puntualidad === 'puntual' && r.tipo === 'entrada' && (
                            <span className="badge badge-puntual" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem' }}>PUNTUAL</span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.8125rem', color: '#000000' }}>{formatTime(r.fecha_hora)}</td>
                      <td>
                        <span className={`badge ${r.metodo === 'qr' ? 'badge-qr' : 'badge-manual'}`}>{r.metodo.toUpperCase()}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          :global(.rapida-grid) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
