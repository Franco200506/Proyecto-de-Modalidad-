'use client'
/**
 * LectorQrView — Vista principal del guardia de seguridad del portón principal.
 *
 * Paleta corporativa: Azul #009DD5, Verde #5AB24B, Gris #000000
 *
 * Características:
 * 1. Lector de códigos QR en tiempo real con cámara
 * 2. Historial en vivo de los estudiantes que van registrando asistencia
 * 3. Estadísticas rápidas del día (entradas, salidas, total)
 * 4. Exportación del historial del día a Excel (.xlsx) con plantilla profesional
 * 5. Exportación del historial del día a Word (.docx)
 * 6. Búsqueda/filtrado del historial
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { apiFetch, getToken } from '@/lib/api-client'
import { useAuth } from '@/context/AuthContext'
import type { Estudiante, Asistencia } from '@/lib/types'
import {
  ScanLine, CheckCircle, XCircle, Clock, RefreshCw, LogOut, User,
  Download, Search, Users, LogIn, ArrowDownToLine, ArrowUpFromLine,
  FileText, Loader2, ShieldCheck, AlertTriangle, X,
} from 'lucide-react'

// Paleta corporativa de la universidad
const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const AZUL_CLARO = '#4DBBE5'
const VERDE = '#5AB24B'
const VERDE_OSCURO = '#3F8A33'
const GRIS = '#000000'
const GRIS_OSCURO = '#000000'
const GRIS_CLARO = '#000000'
const ROJO = '#DC3545'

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
  type: 'success' | 'error' | 'pending'
  title: string
  message?: string
  asistencia?: Asistencia & { estudiante?: any }
  estudiante?: Estudiante
  carnetPendiente?: string
  tipoPendiente?: 'entrada' | 'salida'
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
  const { user } = useAuth()
  const scannerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scanning, setScanning] = useState(false)
  const [cooldown, setCooldown] = useState(false)
  const [pendingConfirm, setPendingConfirm] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)

  // Historial en tiempo real
  const [historial, setHistorial] = useState<HistorialItem[]>([])
  const [loadingHist, setLoadingHist] = useState(true)
  const [searchHist, setSearchHist] = useState('')
  const [stats, setStats] = useState({ entradas: 0, salidas: 0, total: 0 })
  const [exportingWord, setExportingWord] = useState(false)
  const [exportingXLSX, setExportingXLSX] = useState(false)

  const hoy = new Date().toISOString().slice(0, 10)
  const fechaFormateada = new Date().toLocaleDateString('es-ES', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

  // Cargar historial del día
  const cargarHistorial = useCallback(async () => {
    try {
      const res = await apiFetch<any[]>(
        `/api/asistencias/reportes/general?fechaInicio=${hoy}&fechaFin=${hoy}`
      )
      setHistorial(res)
      const entradas = res.filter(r => r.tipo === 'entrada').length
      const salidas = res.filter(r => r.tipo === 'salida').length
      setStats({ entradas, salidas, total: res.length })
    } catch (err) {
      console.error('Error cargando historial:', err)
    } finally {
      setLoadingHist(false)
    }
  }, [hoy])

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
    } catch {}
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
      await cargarHistorial()
    } catch (err: any) {
      let estudianteInfo: Estudiante | undefined
      try {
        estudianteInfo = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(carnet)}`)
      } catch {}
      setResult({
        type: 'error',
        title: 'ACCESO DENEGADO',
        message: err?.error || 'Error registrando asistencia',
        estudiante: estudianteInfo,
      })
    }
  }

  async function onScanSuccess(decodedText: string) {
    // Bloquear si hay cooldown o si hay una confirmación pendiente
    if (cooldown || pendingConfirm) return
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

    // Consultar datos del estudiante ANTES de registrar
    try {
      const estudiante = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(decoded.carnet)}`)
      // Determinar el tipo que se registrará (entrada o salida)
      const now = new Date()
      const startOfToday = new Date(now)
      startOfToday.setHours(0, 0, 0, 0)
      const endOfToday = new Date(now)
      endOfToday.setHours(23, 59, 59, 999)

      // Verificar último registro del día para predecir el tipo
      let tipoPredicho: 'entrada' | 'salida' = 'entrada'
      try {
        const historialEstudiante = await apiFetch<any[]>(
          `/api/asistencias/historial/${encodeURIComponent(decoded.carnet)}`
        )
        const registroHoy = historialEstudiante.find((r) => {
          const fh = new Date(r.fecha_hora)
          return fh >= startOfToday && fh <= endOfToday && r.estado === 'exitoso'
        })
        if (registroHoy && registroHoy.tipo === 'entrada') {
          tipoPredicho = 'salida'
        }
      } catch {}

      // Mostrar panel de confirmación
      setPendingConfirm(true)
      setResult({
        type: 'pending',
        title: 'CONFIRMAR REGISTRO',
        estudiante,
        carnetPendiente: decoded.carnet,
        tipoPendiente: tipoPredicho,
      })
    } catch (err: any) {
      // El estudiante no existe o hubo error
      setPendingConfirm(true)
      setResult({
        type: 'error',
        title: 'ESTUDIANTE NO ENCONTRADO',
        message: `No se encontró ningún estudiante con carnet "${decoded.carnet}". Verifica que el QR sea correcto.`,
      })
    }
  }

  // Confirmar el registro de asistencia
  async function confirmarRegistro() {
    if (!result || result.type !== 'pending' || !result.carnetPendiente) return
    await procesarAsistencia(result.carnetPendiente, result.tipoPendiente, 'qr')
    setPendingConfirm(false)
  }

  // Cancelar el registro pendiente
  function cancelarRegistro() {
    setPendingConfirm(false)
    setResult(null)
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
          (err: any) => {}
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

  // Exportar historial del día a XLSX con plantilla
  async function exportarXLSX() {
    if (historial.length === 0) return
    setExportingXLSX(true)
    try {
      const { exportToXLSX } = await import('@/lib/export-xlsx')
      await exportToXLSX({
        title: 'Historial de Asistencia',
        subtitle: `Fecha: ${new Date(hoy + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}`,
        guardia: user?.nombre_completo,
        sheetName: 'Historial',
        fileName: `Historial_Asistencia_${hoy}`,
        columns: [
          { header: 'Carnet', key: 'carnet', width: 18 },
          { header: 'Nombre', key: 'nombre', width: 18 },
          { header: 'Apellido', key: 'apellido', width: 18 },
          { header: 'Carrera', key: 'carrera', width: 28 },
          { header: 'Tipo', key: 'tipo', width: 12, align: 'center' },
          { header: 'Método', key: 'metodo', width: 12, align: 'center' },
          { header: 'Fecha y Hora', key: 'fecha_hora', width: 24 },
        ],
        data: historialFiltrado.map(r => ({
          carnet: r.carnet,
          nombre: r.nombre,
          apellido: r.apellido,
          carrera: r.carrera,
          tipo: r.tipo,
          metodo: r.metodo,
          fecha_hora: r.fecha_hora,
        })),
        summaryStats: [
          { label: 'Entradas', value: stats.entradas, color: '3F8A33' },
          { label: 'Salidas', value: stats.salidas, color: '007BA8' },
          { label: 'Total', value: stats.total, color: '4A4949' },
        ],
      })
    } catch (err: any) {
      console.error('Error exportando XLSX:', err)
      alert('Error al generar el archivo Excel. Inténtalo de nuevo.')
    } finally {
      setExportingXLSX(false)
    }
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
      if (!res.ok) throw new Error('Error generando reporte Word')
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
    <div style={{ padding: '2rem' }} className="fade-in">
      {/* Encabezado con badge de seguridad */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.25rem 0.75rem', borderRadius: 12,
              background: `${VERDE}15`, border: `1px solid ${VERDE}33`,
              color: VERDE_OSCURO, fontSize: '0.6875rem', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.08em',
            }}>
              <ShieldCheck size={12} />
              Zona de Seguridad
            </div>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#000000', margin: 0, display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
            <ScanLine size={28} style={{ color: AZUL }} />
            Portón Principal — Lector QR
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#000000', margin: '0.375rem 0 0', textTransform: 'capitalize' }}>
            Control de acceso — {fechaFormateada}
          </p>
        </div>
        <button
          className="btn-blue"
          onClick={cargarHistorial}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.125rem' }}
        >
          <RefreshCw size={16} className={loadingHist ? 'spin' : ''} />
          <span style={{ fontSize: '0.875rem' }}>Actualizar</span>
        </button>
      </div>

      {/* Estadísticas rápidas del día — estilo KPI con línea de acento */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard
          icon={<ArrowDownToLine size={22} />}
          label="Entradas Hoy"
          value={stats.entradas}
          color={VERDE}
        />
        <StatCard
          icon={<ArrowUpFromLine size={22} />}
          label="Salidas Hoy"
          value={stats.salidas}
          color={AZUL}
        />
        <StatCard
          icon={<Users size={22} />}
          label="Total Registros"
          value={stats.total}
          color={GRIS}
        />
      </div>

      {/* Grid principal: escáner + resultado */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1.5rem', marginBottom: '2rem' }} className="lector-grid">
        {/* Scanner card */}
        <div className="glass-card" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          {/* Línea de acento superior */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 3,
            background: `linear-gradient(90deg, ${AZUL}, ${AZUL_CLARO})`,
          }} />
          {/* Header del escáner */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <span className={`pulse-indicator ${pendingConfirm ? 'inactive' : scanning ? '' : 'inactive'}`} />
              <span style={{
                fontSize: '0.6875rem', color: '#000000', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.08em',
              }}>
                {pendingConfirm ? 'Confirmación Pendiente' : scanning ? 'Escáner Activo' : 'Escáner Detenido'}
              </span>
            </div>
            <ScanLine size={18} style={{ color: pendingConfirm ? VERDE : AZUL }} />
          </div>
          {/* Aviso de confirmación pendiente */}
          {pendingConfirm && (
            <div style={{
              marginBottom: '1rem',
              padding: '0.75rem 1rem',
              background: `${VERDE}15`,
              border: `1px solid ${VERDE}`,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: VERDE_OSCURO,
              fontSize: '0.8125rem',
              fontWeight: 600,
            }}>
              <AlertTriangle size={16} />
              Hay un registro pendiente de confirmación. Confirma o cancela antes de escanear otro QR.
            </div>
          )}
          {/* Contenedor del lector */}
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
                background: `${AZUL}15`,
                border: `1px solid ${AZUL}33`,
                borderRadius: 8,
                color: AZUL_OSCURO,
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
            padding: '1.5rem',
            position: 'relative',
            overflow: 'hidden',
            borderColor: result?.type === 'success'
              ? `${VERDE}66`
              : result?.type === 'error'
              ? `${ROJO}66`
              : '#007BA8',
            background: result?.type === 'success'
              ? `${VERDE}08`
              : result?.type === 'error'
              ? `${ROJO}08`
              : '#4DBBE5',
          }}
        >
          {/* Línea de acento superior según resultado */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 3,
            background: result?.type === 'success'
              ? `linear-gradient(90deg, ${VERDE}, ${VERDE_OSCURO})`
              : result?.type === 'error'
              ? `linear-gradient(90deg, ${ROJO}, #B02A37)`
              : `linear-gradient(90deg, ${GRIS}, ${GRIS_CLARO})`,
          }} />
          {!result ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, color: '#000000' }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: `${GRIS}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <ScanLine size={32} style={{ color: '#000000' }} />
              </div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#000000' }}>Esperando Escaneo</div>
              <div style={{ fontSize: '0.8125rem', marginTop: '0.375rem', color: '#000000', textAlign: 'center', maxWidth: 280 }}>
                Apunta la cámara al código QR del estudiante para registrar su asistencia
              </div>
            </div>
          ) : result.type === 'pending' ? (
            <div className="slide-in" style={{ minHeight: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: `${AZUL}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Clock size={24} style={{ color: AZUL }} />
                </div>
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: AZUL_OSCURO }}>{result.title}</span>
              </div>

              {/* Aviso de confirmación */}
              <div style={{
                background: `${AZUL}10`,
                border: `2px solid ${AZUL}`,
                borderRadius: 10,
                padding: '1rem 1.25rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.625rem',
              }}>
                <AlertTriangle size={20} style={{ color: AZUL_OSCURO, flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: AZUL_OSCURO, marginBottom: '0.25rem' }}>
                    ¿Confirmar registro de {result.tipoPendiente}?
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#000000' }}>
                    Verifica los datos del estudiante antes de confirmar. El registro se guardará en el historial.
                  </div>
                </div>
              </div>

              {/* Datos del estudiante */}
              {result.estudiante && (
                <div style={{
                  background: `${AZUL}08`, borderRadius: 12, padding: '1.25rem',
                  marginBottom: '1rem',
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.375rem',
                    color: '#000000', marginBottom: '0.75rem',
                    fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                  }}>
                    <User size={12} /> Datos del Estudiante
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <InfoRow label="Estudiante" value={`${result.estudiante.nombre} ${result.estudiante.apellido}`} />
                    <InfoRow label="Carnet" value={result.estudiante.carnet} mono />
                    <InfoRow label="Carrera" value={result.estudiante.carrera} />
                    <InfoRow label="Estado" value={result.estudiante.estado} badge={`badge-${result.estudiante.estado}`} />
                    <InfoRow label="Tipo de Registro" value={result.tipoPendiente || 'entrada'} badge={result.tipoPendiente === 'entrada' ? 'badge-entrada' : 'badge-salida'} />
                    <InfoRow label="Método" value="QR" badge="badge-qr" />
                  </div>
                </div>
              )}

              {/* Botones de confirmación */}
              <div style={{ display: 'flex', gap: '0.625rem' }}>
                <button
                  className="btn-blue"
                  onClick={cancelarRegistro}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <X size={16} /> Cancelar
                </button>
                <button
                  className="btn-primary"
                  onClick={confirmarRegistro}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <CheckCircle size={16} /> Confirmar Registro
                </button>
              </div>
            </div>
          ) : result.type === 'success' ? (
            <div className="slide-in" style={{ minHeight: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: `${VERDE}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckCircle size={24} style={{ color: VERDE }} />
                </div>
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: VERDE_OSCURO }}>{result.title}</span>
              </div>
              {result.asistencia && (
                <>
                  {/* Banner de TARDÍA si aplica */}
                  {(result.asistencia as any).puntualidad === 'tardia' && (
                    <div style={{
                      background: 'rgba(245, 166, 35, 0.12)',
                      border: '2px solid rgba(230, 126, 34, 0.4)',
                      borderRadius: 10,
                      padding: '0.875rem 1rem',
                      marginBottom: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.625rem',
                    }}>
                      <Clock size={20} style={{ color: '#E67E22', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#B5720F' }}>
                          ENTRADA TARDÍA
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#706F6F' }}>
                          El estudiante llegó después de la hora límite permitida
                        </div>
                      </div>
                      <span className="badge badge-tardia" style={{ marginLeft: 'auto', fontSize: '0.6875rem' }}>TARDÍA</span>
                    </div>
                  )}
                  <div style={{
                    background: `${AZUL}08`, borderRadius: 12, padding: '1.25rem',
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem',
                  }}>
                    <InfoRow label="Estudiante" value={result.asistencia.estudiante ? `${result.asistencia.estudiante.nombre} ${result.asistencia.estudiante.apellido}` : 'N/A'} />
                    <InfoRow label="Carnet" value={result.asistencia.carnet} mono />
                    <InfoRow label="Carrera" value={result.asistencia.estudiante?.carrera || 'N/A'} />
                    <InfoRow label="Tipo de Registro" value={result.asistencia.tipo} badge={result.asistencia.tipo === 'entrada' ? 'badge-entrada' : 'badge-salida'} />
                    <InfoRow label="Puntualidad" value={(result.asistencia as any).puntualidad === 'tardia' ? 'TARDÍA' : 'PUNTUAL'} badge={(result.asistencia as any).puntualidad === 'tardia' ? 'badge-tardia' : 'badge-puntual'} />
                    <InfoRow label="Hora" value={new Date(result.asistencia.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })} />
                    <InfoRow label="Método" value={result.asistencia.metodo.toUpperCase()} badge={result.asistencia.metodo === 'qr' ? 'badge-qr' : 'badge-manual'} />
                  </div>
                </>
              )}
              {result.asistencia?.tipo === 'entrada' && (
                <button
                  className="btn-blue"
                  onClick={registrarSalidaManual}
                  style={{ width: '100%', marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <LogOut size={16} /> Registrar Salida Manualmente
                </button>
              )}
            </div>
          ) : (
            <div className="slide-in" style={{ minHeight: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: `${ROJO}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <XCircle size={24} style={{ color: ROJO }} />
                </div>
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: ROJO }}>{result.title}</span>
              </div>
              <div style={{
                background: `${ROJO}08`, border: `1px solid ${ROJO}33`,
                borderRadius: 8, padding: '0.875rem 1rem',
                color: '#B02A37', fontSize: '0.875rem', marginBottom: '1rem',
              }}>
                {result.message}
              </div>
              {result.estudiante && (
                <div style={{
                  background: `${AZUL}08`, borderRadius: 12, padding: '1.25rem',
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.375rem',
                    color: '#000000', marginBottom: '0.75rem',
                    fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                  }}>
                    <User size={12} /> Información del Estudiante
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <InfoRow label="Estudiante" value={`${result.estudiante.nombre} ${result.estudiante.apellido}`} />
                    <InfoRow label="Carnet" value={result.estudiante.carnet} mono />
                    <InfoRow label="Carrera" value={result.estudiante.carrera} />
                    <InfoRow label="Estado" value={result.estudiante.estado} badge={`badge-${result.estudiante.estado}`} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Historial del día */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Clock size={18} style={{ color: AZUL }} />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#000000' }}>
              Historial de Hoy
            </h3>
            <span style={{
              fontSize: '0.75rem', color: '#000000', background: '#FFFFFF',
              padding: '0.25rem 0.625rem', borderRadius: 12, fontWeight: 600,
            }}>
              {historial.length} {historial.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flex: 1, maxWidth: 540 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#000000' }} />
              <input
                className="input-glass"
                placeholder="Buscar en el historial..."
                value={searchHist}
                onChange={(e) => setSearchHist(e.target.value)}
                style={{ paddingLeft: '2.25rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem 0.5rem 2.25rem' }}
              />
            </div>
            <button
              className="btn-blue"
              onClick={cargarHistorial}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }}
              title="Recargar historial"
            >
              <RefreshCw size={14} className={loadingHist ? 'spin' : ''} />
            </button>
            <button
              className="btn-blue"
              onClick={exportarXLSX}
              disabled={historial.length === 0 || exportingXLSX}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem' }}
              title="Exportar historial en formato Excel (.xlsx)"
            >
              {exportingXLSX ? (
                <>
                  <Loader2 size={14} className="spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Download size={14} />
                  Excel
                </>
              )}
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
          <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : historialFiltrado.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: '#000000', fontSize: '0.875rem' }}>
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
                    <td style={{ fontWeight: 500, color: '#000000' }}>{r.apellido}, {r.nombre}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        {r.tipo === 'entrada' ? (
                          <span className="badge badge-entrada" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <LogIn size={11} /> Entrada
                          </span>
                        ) : (
                          <span className="badge badge-salida" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <LogOut size={11} /> Salida
                          </span>
                        )}
                        {(r as any).puntualidad === 'tardia' && (
                          <span className="badge badge-tardia" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem' }}>TARDÍA</span>
                        )}
                        {(r as any).puntualidad === 'puntual' && r.tipo === 'entrada' && (
                          <span className="badge badge-puntual" style={{ fontSize: '0.625rem', padding: '0.125rem 0.375rem' }}>PUNTUAL</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${r.metodo === 'qr' ? 'badge-qr' : 'badge-manual'}`}>
                        {r.metodo.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#000000', textAlign: 'right', fontFamily: 'Courier New, monospace' }}>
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

// StatCard con estilo KPI (igual que el dashboard del admin)
function StatCard({ icon, label, value, color }: {
  icon: React.ReactNode
  label: string
  value: number
  color: string
}) {
  return (
    <div className="glass-card" style={{ padding: '1.75rem', position: 'relative', overflow: 'hidden' }}>
      {/* Línea de acento inferior */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${color}, transparent)`,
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
          fontSize: '0.6875rem', color: '#000000', fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#000000', lineHeight: 1 }}>
        {value}
      </div>
    </div>
  )
}

function InfoRow({ label, value, mono, badge }: { label: string; value: string; mono?: boolean; badge?: string }) {
  return (
    <div>
      <div style={{
        fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.05em',
        color: '#000000', marginBottom: '0.375rem', fontWeight: 600,
      }}>
        {label}
      </div>
      {badge ? (
        <span className={`badge ${badge}`}>{value}</span>
      ) : (
        <div style={{ fontWeight: 500, color: '#000000', fontFamily: mono ? 'Courier New, monospace' : undefined, fontSize: '0.875rem' }}>
          {value}
        </div>
      )}
    </div>
  )
}
