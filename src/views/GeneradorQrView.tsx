'use client'
import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante } from '@/lib/types'
import { useNav } from '@/lib/nav'
import { CredentialCardV2WithQR as CredentialCardV2, imprimirCredencialV2 } from '@/components/feature/CredentialCardV2'
import { ArrowLeft, Download, Printer, RefreshCw, QrCode } from 'lucide-react'

export function GeneradorQrView() {
  const { params, setView } = useNav()
  const carnet = params.carnet
  const [estudiante, setEstudiante] = useState<Estudiante | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!carnet) {
      setView('admin-estudiantes')
      return
    }
    (async () => {
      setLoading(true)
      try {
        const e = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(carnet)}`)
        setEstudiante(e)
        const res = await apiFetch<{ qrDataUrl: string }>('/api/qr/generar', {
          method: 'POST',
          body: JSON.stringify({ carnet: e.carnet }),
        })
        setQrDataUrl(res.qrDataUrl)
      } catch (err: any) {
        setError(err?.error || 'Estudiante no encontrado')
      } finally {
        setLoading(false)
      }
    })()
  }, [carnet, setView])

  function descargarQR() {
    if (!qrDataUrl || !estudiante) return
    const a = document.createElement('a')
    a.href = qrDataUrl
    a.download = `QR_${estudiante.carnet}.png`
    a.click()
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <RefreshCw size={28} className="spin " />
      </div>
    )
  }

  if (error || !estudiante) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="glass-card" style={{ padding: '1rem', color: '#E57373', marginBottom: '1rem' }}>{error || 'Error desconocido'}</div>
        <button className="btn-secondary" onClick={() => setView('admin-estudiantes')} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <ArrowLeft size={16} /> Volver a Estudiantes
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem' }} className="fade-in">
      <div
        onClick={() => setView('admin-estudiantes')}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#000000', cursor: 'pointer', fontSize: '0.875rem', marginBottom: '1rem' }}
      >
        <ArrowLeft size={16} /> Volver a Estudiantes
      </div>

      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#000000', margin: '0 0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
        <QrCode size={26} className="" />
        Generador de Códigos QR
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 540px) minmax(0, 1fr)', gap: '1.5rem', alignItems: 'start' }} className="qr-grid">
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <CredentialCardV2 estudiante={estudiante} qrDataUrl={qrDataUrl} />
        </div>

        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.125rem', fontWeight: 600, color: '#000000' }}>
            Información del QR
          </h3>
          <p style={{ fontSize: '0.875rem', color: '#000000', lineHeight: 1.6, marginBottom: '1rem' }}>
            Este código QR contiene el identificador único del estudiante ({estudiante.carnet}). Al ser escaneado por el lector de QR del sistema, se registrará automáticamente la entrada o salida del estudiante según corresponda.
          </p>
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              padding: '0.875rem 1rem',
              fontFamily: 'Courier New, monospace',
              color: '#4DBBE5',
              fontSize: '0.8125rem',
              marginBottom: '1.5rem',
              wordBreak: 'break-all',
            }}
          >
            {JSON.stringify({ carnet: estudiante.carnet })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#000000', fontWeight: 600, marginBottom: '0.25rem' }}>
              Datos del estudiante
            </div>
            <div style={{ fontSize: '0.875rem', color: '#000000' }}>
              <strong style={{ color: '#000000' }}>Nombre:</strong> {estudiante.nombre} {estudiante.apellido}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#000000' }}>
              <strong style={{ color: '#000000' }}>Carrera:</strong> {estudiante.carrera}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#000000' }}>
              <strong style={{ color: '#000000' }}>Carnet:</strong> <span style={{ fontFamily: 'Courier New, monospace', color: '#4DBBE5' }}>{estudiante.carnet}</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#000000' }}>
              <strong style={{ color: '#000000' }}>Estado:</strong> <span className={`badge badge-${estudiante.estado}`} style={{ marginLeft: '0.25rem' }}>{estudiante.estado}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1.5rem' }}>
            <button className="btn-secondary" onClick={descargarQR} disabled={!qrDataUrl} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
              <Download size={16} /> Descargar Imagen QR
            </button>
            <button className="btn-primary" onClick={() => imprimirCredencialV2(estudiante, qrDataUrl)} disabled={!qrDataUrl} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
              <Printer size={16} /> Imprimir Credencial
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          :global(.qr-grid) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
