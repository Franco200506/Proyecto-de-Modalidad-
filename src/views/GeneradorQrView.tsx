'use client'
import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante } from '@/lib/types'
import { useNav } from '@/lib/nav'
import { CredentialCard } from './EstudiantesView'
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
        const e = await apiFetch<Estudiante>(`/api/estudiantes/carnet/${carnet}`)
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

  function imprimirCredencial() {
    if (!qrDataUrl || !estudiante) return
    const w = window.open('', '_blank', 'width=600,height=800')
    if (!w) return
    const e = estudiante
    w.document.write(`
      <!DOCTYPE html><html><head><title>Credencial ${e.carnet}</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; font-family: 'Inter', sans-serif; }
        body { padding: 40px; background: #f1f5f9; display:flex; justify-content:center; align-items:center; min-height:100vh; }
        .credential { width: 350px; border-radius: 16px; overflow: hidden; background: linear-gradient(135deg, #1e3a8a, #0f172a); color: white; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
        .credential-header { padding: 20px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .credential-header h2 { font-size: 14px; letter-spacing: 0.15em; font-weight: 700; }
        .credential-header p { font-size: 11px; color: rgba(255,255,255,0.7); margin-top: 4px; }
        .credential-body { padding: 24px; text-align: center; }
        .qr-container { background: white; padding: 12px; border-radius: 12px; display: inline-block; margin-bottom: 16px; }
        .qr-container img { width: 200px; height: 200px; display: block; }
        .student-name { font-size: 18px; font-weight: 700; margin-bottom: 4px; }
        .student-carrera { font-size: 12px; color: rgba(255,255,255,0.8); margin-bottom: 8px; }
        .student-carnet { font-size: 14px; font-family: 'Courier New', monospace; color: #60a5fa; margin-bottom: 8px; }
        .student-estado { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 10px; font-weight: 600; text-transform: uppercase; background: ${e.estado === 'activo' ? 'rgba(16,185,129,0.2)' : e.estado === 'suspendido' ? 'rgba(239,68,68,0.2)' : 'rgba(100,116,139,0.2)'}; color: ${e.estado === 'activo' ? '#34d399' : e.estado === 'suspendido' ? '#f87171' : '#94a3b8'}; }
        @media print { body { background: white; padding: 0; } }
      </style></head>
      <body>
        <div class="credential">
          <div class="credential-header"><h2>CREDENCIAL ESTUDIANTIL</h2><p>Universidad de Control</p></div>
          <div class="credential-body">
            <div class="qr-container"><img src="${qrDataUrl}" alt="QR" /></div>
            <div class="student-name">${e.nombre} ${e.apellido}</div>
            <div class="student-carrera">${e.carrera}</div>
            <div class="student-carnet">${e.carnet}</div>
            <span class="student-estado">${e.estado}</span>
          </div>
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body></html>
    `)
    w.document.close()
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <RefreshCw size={28} className="spin text-blue-400" />
      </div>
    )
  }

  if (error || !estudiante) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="glass-card" style={{ padding: '1rem', color: '#f87171', marginBottom: '1rem' }}>{error || 'Error desconocido'}</div>
        <button className="btn-secondary" onClick={() => setView('admin-estudiantes')}>← Volver</button>
      </div>
    )
  }

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      <div
        onClick={() => setView('admin-estudiantes')}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#94a3b8', cursor: 'pointer', fontSize: '0.875rem', marginBottom: '1rem' }}
      >
        <ArrowLeft size={16} /> Volver a Estudiantes
      </div>

      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <QrCode size={28} className="text-blue-400" /> Generador de Códigos QR
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 400px) minmax(0, 1fr)', gap: '1.5rem' }} className="qr-grid">
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <CredentialCard estudiante={estudiante} qrDataUrl={qrDataUrl} />
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.125rem', fontWeight: 700, color: '#f8fafc' }}>Generador de Códigos QR</h3>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1rem' }}>
            Este código QR contiene el identificador único del estudiante ({estudiante.carnet}). Al ser escaneado por el lector de QR del sistema, se registrará automáticamente la entrada o salida del estudiante según corresponda.
          </p>
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              padding: '0.75rem 1rem',
              fontFamily: 'Courier New, monospace',
              color: '#60a5fa',
              fontSize: '0.8125rem',
              marginBottom: '1.25rem',
              wordBreak: 'break-all',
            }}
          >
            {JSON.stringify({ carnet: estudiante.carnet })}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button className="btn-secondary" onClick={descargarQR} disabled={!qrDataUrl} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
              <Download size={16} /> Descargar Imagen QR
            </button>
            <button className="btn-primary" onClick={imprimirCredencial} disabled={!qrDataUrl} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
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
