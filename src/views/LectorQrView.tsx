'use client'
/**
 * LectorQrView — Vista principal del guardia de seguridad del portón principal.
 *
 * Características:
 * 1. Lector de códigos QR en tiempo real con cámara
 * 2. Historial en vivo de los estudiantes que van registrando asistencia
 * 3. Estadísticas rápidas del día (entradas, salidas, total)
 * 4. Exportación del historial del día a CSV
 * 5. Exportación del historial del día a Word (.docx)
 * 6. Búsqueda/filtrado del historial
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { apiFetch, getToken } from '@/lib/api-client'
import type { Estudiante, Asistencia } from '@/lib/types'
import {
  ScanLine, CheckCircle, XCircle, Clock, RefreshCw, LogOut, User,
  Download, Search, Users, LogIn, ArrowDownToLine, ArrowUpFromLine,
  FileText, Loader2,
} from 'lucide-react'

// Paleta corporativa
const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const GRIS = '#706F6F'
const GRIS_OSCURO = '#4A4949'

// Carga dinámica de html5-qrcode
let Html5QrcodeScanner: any = null
async function loadScanner() {
  if (!Html5QrcodeScanner) {
    const mod = await import('html5-qrcode')
    Html5QrcodeScanner = mod.Html5QrcodeScanner
  }
  return Html5QrcodeScanner
}

interface ScanResult {
  type: 'success' | 'error'
  title: string
  message?: string
  asistencia?: Asistencia & { estudiante?: any }
  estudiante?: Estudiante
}

interface HistorialItem {
  id: number
  carnet: string
  tipo: string
  metodo: string
  fecha_hora: string
  nombre: string
  apellido: string
  carrera: string
}

export function LectorQrView() {
  const scannerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scanning, setScanning] = useState(false)
  const [cooldown, setCooldown] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)

  // Historial en tiempo real
  const [historial, setHistorial] = useState<HistorialItem[]>([])
  const [loadingHist, setLoadingHist] = useState(true)
  const [searchHist, setSearchHist] = useState('')
  const [stats, setStats] = useState({ entradas: 0, salidas: 0, total: 0 })
  const [exportingWord, setExportingWord] = useState(false)

  const hoy = new Date().toISOString().slice(0, 10)

  // Cargar historial del día
  const cargarHistorial = useCallback(async () => {
    try {
      const res = await apiFetch<any[]>(
        `/api/asistencias/reportes/general?fechaInicio=${hoy}&fechaFin=${hoy}`
      )
      setHistorial(res)
      // Calcular estadísticas
      const entradas = res.filter(r => r.tipo === 'entrada').length
      const salidas = res.filter(r => r.tipo === 'salida').length
      setStats({ entradas, salidas, total: res.length })
    } catch (err) {
      console.error('Error cargando historial:', err)
    } finally {
      setLoadingHist(false)
    }
  }, [hoy])

  // Cargar historial al montar
  useEffect(() => {
    cargarHistorial()
  }, [cargarHistorial])

  // Decodificar QR (JSON o carnet plano)
  function decodeQr(qrData: string): { carnet: string } | null {
    try {
      const parsed = JSON.parse(qrData)
      if (parsed?.carnet) return { carnet: String(parsed.carnet) }
      return null
    } catch {
      // Aceptar cualquier texto como carnet (flexibilidad)
      const trimmed = qrData.trim()
      if (trimmed.length >= 1) return { carnet: trimmed }
      return null
    }
  }

  // Beep de confirmación
  function beep() {
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 800
      gain.gain.setValueAtTime(1, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.15)
    } catch {
      // ignore
    }
  }

  // Procesar asistencia
  async function procesarAsistencia(carnet: string, tipo?: 'entrada' | 'salida', metodo: 'qr' | 'manual' = 'qr') {
    try {
      const asistencia = await apiFetch<any>('/api/asistencias/registrar', {
        method: 'POST',
        body: JSON.stringify({ carnet, tipo, metodo }),
      })
      beep()
      setResult({
        type: 'success',
        title: 'ASISTENCIA REGISTRADA',
        asistencia,
      })
      // Recargar historial tras cada registro exitoso
      await cargarHistorial()
    } catch (err: any) {
      let estudianteInfo: Estudiante | undefined
      try {
        estudianteInfo = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(carnet)}`)
      } catch {
        // student not found
      }
      setResult({
        type: 'error',
        title: 'ACCESO DENEGADO',
        message: err?.error || 'Error registrando asistencia',
        estudiante: estudianteInfo,
      })
    }
  }

  async function onScanSuccess(decodedText: string) {
    if (cooldown) return
    setCooldown(true)
    setTimeout(() => setCooldown(false), 2000)

    const decoded = decodeQr(decodedText)
    if (!decoded) {
      setResult({
        type: 'error',
        title: 'FORMATO INVÁLIDO',
        message: 'El código QR escaneado no tiene un formato válido',
      })
      return
    }
    await procesarAsistencia(decoded.carnet)
  }

  // Inicializar escáner
  useEffect(() => {
    let mounted = true
    ;(async () => {
      const Scanner = await loadScanner()
      if (!mounted || !containerRef.current) return
      try {
        const scanner = new Scanner(
          'reader',
          {
            fps: 10,
            qrbox: { width: 230, height: 230 },
            aspectRatio: 1.0,
            showTorchButtonIfSupported: true,
          },
          false
        )
        scanner.render(
          (text: string) => onScanSuccess(text),
          (err: any) => { /* per-frame decode failures, ignore */ }
        )
        scannerRef.current = scanner
        setScanning(true)
      } catch (err) {
        console.error('Error inicializando escáner:', err)
        setScanning(false)
      }
    })()

    return () => {
      mounted = false
      if (scannerRef.current) {
        try {
          scannerRef.current.clear()
        } catch {}
        scannerRef.current = null
      }
    }
  }, [])

  async function registrarSalidaManual() {
    if (!result?.asistencia?.carnet) return
    await procesarAsistencia(result.asistencia.carnet, 'salida', 'manual')
  }

  // Exportar historial del día a CSV
  function exportarCSV() {
    const headers = ['Carnet', 'Nombre', 'Apellido', 'Carrera', 'Tipo', 'Método', 'Fecha y Hora']
    const rows = historialFiltrado.map(r => [
      r.carnet,
      r.nombre,
      r.apellido,
      r.carrera,
      r.tipo,
      r.metodo,
      new Date(r.fecha_hora).toLocaleString('es-ES'),
    ])
    const csv = [headers, ...rows]
      .map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `historial_asistencia_${hoy}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Exportar historial del día a Word (.docx)
  async function exportarWord() {
    if (historial.length === 0) return
    setExportingWord(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/reportes/historial-word?fecha=${hoy}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) {
        throw new Error('Error generando reporte Word')
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Historial_Asistencia_${hoy}.docx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err: any) {
      console.error('Error exportando Word:', err)
      alert('Error al generar el reporte Word. Inténtalo de nuevo.')
    } finally {
      setExportingWord(false)
    }
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('es-ES', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
    })
  }

  // Filtrar historial por búsqueda
  const historialFiltrado = historial.filter(r => {
    const q = searchHist.trim().toLowerCase()
    if (!q) return true
    return r.carnet.toLowerCase().includes(q) ||
      r.nombre.toLowerCase().includes(q) ||
      r.apellido.toLowerCase().includes(q) ||
      r.carrera.toLowerCase().includes(q)
  })

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      {/* Encabezado */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: GRIS_OSCURO, margin: 0, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <ScanLine size={28} style={{ color: AZUL }} />
            Portón Principal — Lector QR
          </h1>
          <p style={{ fontSize: '0.875rem', color: GRIS, margin: '0.375rem 0 0' }}>
            Escanea el código QR del estudiante para registrar su entrada o salida
          </p>
        </div>
      </div>

      {/* Estadísticas rápidas del día */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard
          icon={<ArrowDownToLine size={20} />}
          label="Entradas Hoy"
          value={stats.entradas}
          color={VERDE}
        />
        <StatCard
          icon={<ArrowUpFromLine size={20} />}
          label="Salidas Hoy"
          value={stats.salidas}
          color={AZUL}
        />
        <StatCard
          icon={<Users size={20} />}
          label="Total Registros"
          value={stats.total}
          color={GRIS}
        />
      </div>

      {/* Grid principal: escáner + resultado */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem', marginBottom: '1.5rem' }} className="lector-grid">
        {/* Scanner card */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
            <span className={`pulse-indicator ${scanning ? '' : 'inactive'}`} />
            <span style={{ fontSize: '0.875rem', color: GRIS_OSCURO, fontWeight: 600 }}>
              {scanning ? 'Escáner activo' : 'Escáner detenido'}
            </span>
          </div>
          <div
            id="reader"
            ref={containerRef}
            style={{ width: '100%', minHeight: 300, borderRadius: 12, overflow: 'hidden' }}
          />
          {cooldown && (
            <div
              style={{
                marginTop: '1rem',
                padding: '0.625rem 0.875rem',
                background: 'rgba(230, 126, 34, 0.1)',
                border: '1px solid rgba(230, 126, 34, 0.3)',
                borderRadius: 8,
                color: '#B5720F',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
              }}
            >
              <Clock size={14} className="spin" /> Procesando... Espere 2 segundos
            </div>
          )}
        </div>

        {/* Result card */}
        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            borderColor: result?.type === 'success'
              ? 'rgba(90, 178, 75, 0.4)'
              : result?.type === 'error'
              ? 'rgba(220, 53, 69, 0.4)'
              : '#E0E2E5',
            background: result?.type === 'success'
              ? 'rgba(90, 178, 75, 0.04)'
              : result?.type === 'error'
              ? 'rgba(220, 53, 69, 0.04)'
              : '#FFFFFF',
          }}
        >
          {!result ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, color: GRIS }}>
              <ScanLine size={48} style={{ marginBottom: '0.75rem', opacity: 0.4 }} />
              <div style={{ fontSize: '0.9375rem', fontWeight: 500, color: GRIS_OSCURO }}>Esperando Escaneo</div>
              <div style={{ fontSize: '0.8125rem', marginTop: '0.25rem', color: GRIS }}>
                Apunta la cámara al código QR del estudiante
              </div>
            </div>
          ) : result.type === 'success' ? (
            <div className="slide-in" style={{ minHeight: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
                <CheckCircle size={28} style={{ color: VERDE }} />
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: VERDE }}>{result.title}</span>
              </div>
              {result.asistencia && (
                <div style={{ background: 'rgba(0, 157, 213, 0.05)', borderRadius: 12, padding: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
                  <InfoRow label="Estudiante" value={result.asistencia.estudiante ? `${result.asistencia.estudiante.nombre} ${result.asistencia.estudiante.apellido}` : 'N/A'} />
                  <InfoRow label="Carnet" value={result.asistencia.carnet} mono />
                  <InfoRow label="Carrera" value={result.asistencia.estudiante?.carrera || 'N/A'} />
                  <InfoRow label="Registro tipo" value={result.asistencia.tipo} badge={result.asistencia.tipo === 'entrada' ? 'badge-entrada' : 'badge-salida'} />
                  <InfoRow label="Hora" value={new Date(result.asistencia.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })} />
                  <InfoRow label="Método" value={result.asistencia.metodo.toUpperCase()} badge={result.asistencia.metodo === 'qr' ? 'badge-qr' : 'badge-manual'} />
                </div>
              )}
              {result.asistencia?.tipo === 'entrada' && (
                <button
                  className="btn-secondary"
                  onClick={registrarSalidaManual}
                  style={{ width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}
                >
                  <LogOut size={16} /> Registrar Salida Manualmente
                </button>
              )}
            </div>
          ) : (
            <div className="slide-in" style={{ minHeight: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
                <XCircle size={28} style={{ color: '#DC3545' }} />
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#DC3545' }}>{result.title}</span>
              </div>
              <div style={{ background: 'rgba(220, 53, 69, 0.08)', border: '1px solid rgba(220, 53, 69, 0.3)', borderRadius: 8, padding: '0.75rem 1rem', color: '#B02A37', fontSize: '0.875rem', marginBottom: '1rem' }}>
                {result.message}
              </div>
              {result.estudiante && (
                <div style={{ background: 'rgba(0, 157, 213, 0.05)', borderRadius: 12, padding: '1rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: GRIS, marginBottom: '0.5rem' }}>
                    <User size={14} /> Información del estudiante
                  </div>
                  <InfoRow label="Estudiante" value={`${result.estudiante.nombre} ${result.estudiante.apellido}`} />
                  <InfoRow label="Carnet" value={result.estudiante.carnet} mono />
                  <InfoRow label="Carrera" value={result.estudiante.carrera} />
                  <InfoRow label="Estado" value={result.estudiante.estado} badge={`badge-${result.estudiante.estado}`} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Historial del día */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Clock size={18} style={{ color: AZUL }} />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: GRIS_OSCURO }}>
              Historial de Hoy
            </h3>
            <span style={{ fontSize: '0.75rem', color: GRIS, background: '#F0F2F4', padding: '0.125rem 0.5rem', borderRadius: 12 }}>
              {historial.length} registros
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flex: 1, maxWidth: 500 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: GRIS }} />
              <input
                className="input-glass"
                placeholder="Buscar en el historial..."
                value={searchHist}
                onChange={(e) => setSearchHist(e.target.value)}
                style={{ paddingLeft: '2.25rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem 0.5rem 2.25rem' }}
              />
            </div>
            <button
              className="btn-secondary"
              onClick={cargarHistorial}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }}
              title="Recargar historial"
            >
              <RefreshCw size={14} className={loadingHist ? 'spin' : ''} />
            </button>
            <button
              className="btn-secondary"
              onClick={exportarCSV}
              disabled={historial.length === 0}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem' }}
              title="Exportar historial en formato CSV"
            >
              <Download size={14} />
              CSV
            </button>
            <button
              className="btn-primary"
              onClick={exportarWord}
              disabled={historial.length === 0 || exportingWord}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem' }}
              title="Exportar historial en formato Word (.docx)"
            >
              {exportingWord ? (
                <>
                  <Loader2 size={14} className="spin" />
                  Generando...
                </>
              ) : (
                <>
                  <FileText size={14} />
                  Exportar Word
                </>
              )}
            </button>
          </div>
        </div>

        {loadingHist ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: GRIS }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : historialFiltrado.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: GRIS, fontSize: '0.875rem' }}>
            {searchHist ? 'No se encontraron registros que coincidan con la búsqueda' : 'No hay registros de asistencia hoy todavía'}
          </div>
        ) : (
          <div style={{ overflowX: 'auto', maxHeight: 400, overflowY: 'auto' }} className="scroll-area">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Estudiante</th>
                  <th>Tipo</th>
                  <th>Método</th>
                  <th style={{ textAlign: 'right' }}>Hora</th>
                </tr>
              </thead>
              <tbody>
                {historialFiltrado.map((r) => (
                  <tr key={r.id} style={{ animation: 'fadeIn 0.3s ease-out' }}>
                    <td><span className="badge badge-carnet">{r.carnet}</span></td>
                    <td style={{ fontWeight: 500, color: GRIS_OSCURO }}>{r.apellido}, {r.nombre}</td>
                    <td>
                      {r.tipo === 'entrada' ? (
                        <span className="badge badge-entrada" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <LogIn size={11} /> Entrada
                        </span>
                      ) : (
                        <span className="badge badge-salida" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <LogOut size={11} /> Salida
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${r.metodo === 'qr' ? 'badge-qr' : 'badge-manual'}`}>
                        {r.metodo.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: GRIS, textAlign: 'right', fontFamily: 'Courier New, monospace' }}>
                      {formatTime(r.fecha_hora)}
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
          :global(.lector-grid) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

function StatCard({ icon, label, value, color }: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
}) {
  return (
    <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
      <div
        style={{
          width: 44, height: 44, borderRadius: 10,
          background: `${color}15`,
          border: `1px solid ${color}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: GRIS_OSCURO, lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: '0.6875rem', color: GRIS, marginTop: '0.25rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value, mono, badge }: { label: string; value: string; mono?: boolean; badge?: string }) {
  return (
    <div>
      <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: GRIS, marginBottom: '0.25rem', fontWeight: 600 }}>{label}</div>
      {badge ? (
        <span className={`badge ${badge}`}>{value}</span>
      ) : (
        <div style={{ fontWeight: 500, color: GRIS_OSCURO, fontFamily: mono ? 'Courier New, monospace' : undefined }}>{value}</div>
      )}
    </div>
  )
}
