'use client'
import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante, Asistencia } from '@/lib/types'
import {
  ScanLine, CheckCircle, XCircle, Clock, RefreshCw, LogOut, User,
} from 'lucide-react'

// Dynamically import html5-qrcode (it's a client-only lib)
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

export function LectorQrView() {
  const scannerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scanning, setScanning] = useState(false)
  const [cooldown, setCooldown] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [scannerReady, setScannerReady] = useState(false)

  // Decode QR data (JSON or plain carnet)
  function decodeQr(qrData: string): { carnet: string } | null {
    try {
      const parsed = JSON.parse(qrData)
      if (parsed?.carnet) return { carnet: String(parsed.carnet) }
      return null
    } catch {
      // Tolerate plain carnet string
      if (/^EST-\d{4}-\d{4}$/.test(qrData)) return { carnet: qrData }
      return null
    }
  }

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
    } catch (err: any) {
      // On error, attempt to fetch student to display state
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
        setScannerReady(true)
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

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ScanLine size={28} className="text-blue-400" /> Lector de Códigos QR
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem' }} className="lector-grid">
        {/* Scanner card */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
            <span className={`pulse-indicator ${scanning ? '' : 'inactive'}`} />
            <span style={{ fontSize: '0.875rem', color: '#cbd5e1', fontWeight: 500 }}>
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
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: 8,
                color: '#fbbf24',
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
              ? 'rgba(16, 185, 129, 0.4)'
              : result?.type === 'error'
              ? 'rgba(239, 68, 68, 0.4)'
              : 'rgba(255,255,255,0.05)',
            background: result?.type === 'success'
              ? 'rgba(16, 185, 129, 0.05)'
              : result?.type === 'error'
              ? 'rgba(239, 68, 68, 0.05)'
              : 'rgba(30, 41, 59, 0.4)',
          }}
        >
          {!result ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, color: '#64748b' }}>
              <ScanLine size={48} style={{ marginBottom: '0.75rem', opacity: 0.5 }} />
              <div style={{ fontSize: '0.875rem' }}>Esperando Escaneo</div>
              <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: '#475569' }}>Apunta la cámara al código QR del estudiante</div>
            </div>
          ) : result.type === 'success' ? (
            <div className="slide-in" style={{ minHeight: 320 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
                <CheckCircle size={28} className="text-emerald-400" />
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#34d399' }}>{result.title}</span>
              </div>
              {result.asistencia && (
                <div style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: 12, padding: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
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
                <XCircle size={28} className="text-red-400" />
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#f87171' }}>{result.title}</span>
              </div>
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 8, padding: '0.75rem 1rem', color: '#fca5a5', fontSize: '0.875rem', marginBottom: '1rem' }}>
                {result.message}
              </div>
              {result.estudiante && (
                <div style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: 12, padding: '1rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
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

      <style jsx>{`
        @media (max-width: 900px) {
          :global(.lector-grid) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

function InfoRow({ label, value, mono, badge }: { label: string; value: string; mono?: boolean; badge?: string }) {
  return (
    <div>
      <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', marginBottom: '0.25rem' }}>{label}</div>
      {badge ? (
        <span className={`badge ${badge}`}>{value}</span>
      ) : (
        <div style={{ fontWeight: 500, color: '#f8fafc', fontFamily: mono ? 'Courier New, monospace' : undefined }}>{value}</div>
      )}
    </div>
  )
}
