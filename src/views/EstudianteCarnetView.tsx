'use client'
/**
 * EstudianteCarnetView — Carnet digital del estudiante con QR.
 * Vista móvil que muestra el carnet con foto, datos y QR grande para escanear.
 */
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import { useAuth } from '@/context/AuthContext'
import {
  IdCard, RefreshCw, AlertTriangle,
  GraduationCap, Hash, ShieldCheck,
} from 'lucide-react'

const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const VERDE = '#5AB24B'
const GRIS = '#706F6F'

interface CarnetData {
  id: number
  carnet: string
  nombre: string
  apellido: string
  carrera: string
  universidad: string
  correo: string
  telefono?: string | null
  foto?: string | null
  color_tarjeta: string
  template: string
  estado: string
  qr_data: string
}

export function EstudianteCarnetView() {
  const { user, logout } = useAuth()
  const [data, setData] = useState<CarnetData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qrUrl, setQrUrl] = useState('')

  const cargar = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const d = await apiFetch<CarnetData>('/api/estudiante/carnet')
      setData(d)
      // Generar QR como data URL usando la API del sistema.
      try {
        const qrRes = await fetch(`/api/qr/generar`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
          },
          body: JSON.stringify({ carnet: d.carnet }),
        })
        if (qrRes.ok) {
          const qrData = await qrRes.json()
          if (qrData.qrDataUrl) setQrUrl(qrData.qrDataUrl)
        }
      } catch (e) {
        console.error('Error cargando QR:', e)
      }
    } catch (err: any) {
      setError(err?.error || 'Error cargando tu carnet')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: GRIS }}>
        <RefreshCw size={32} className="spin" style={{ margin: '0 auto 0.5rem' }} />
        <p style={{ fontSize: '0.875rem' }}>Cargando tu carnet...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ color: '#DC3545', margin: '0 auto 0.75rem' }} />
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#000', marginBottom: '0.5rem' }}>
          Error
        </h2>
        <p style={{ fontSize: '0.875rem', color: GRIS, marginBottom: '1.5rem' }}>{error}</p>
        <button className="btn-primary" onClick={cargar} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={16} /> Reintentar
        </button>
      </div>
    )
  }

  if (!data) return null

  return (
    <div style={{ padding: '1rem' }}>
      {/* Header pequeño */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '1rem', padding: '0.5rem 0',
      }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#000', margin: 0 }}>
            Mi Carnet Digital
          </h1>
          <p style={{ fontSize: '0.75rem', color: GRIS, margin: '0.125rem 0 0' }}>
            Muestra este QR al guardia
          </p>
        </div>
        <button
          onClick={() => cargar()}
          aria-label="Refrescar"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '0.5rem', color: AZUL,
          }}
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Carnet digital */}
      <CarnetDigital data={data} qrUrl={qrUrl} />

      {/* Instrucciones */}
      <div style={{
        background: 'rgba(0, 157, 213, 0.06)',
        border: '1px solid rgba(0, 157, 213, 0.2)',
        borderRadius: 12,
        padding: '0.875rem 1rem',
        marginTop: '1rem',
        fontSize: '0.8125rem',
        color: '#000',
      }}>
        <div style={{ fontWeight: 600, marginBottom: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <ShieldCheck size={14} style={{ color: AZUL }} /> Cómo usar tu carnet
        </div>
        <ol style={{ margin: 0, paddingLeft: '1.25rem', color: '#404040', lineHeight: 1.6 }}>
          <li>Muestra este QR al guardia en el portón.</li>
          <li>El guardia lo escaneará con su dispositivo.</li>
          <li>Espera la confirmación de entrada o salida.</li>
        </ol>
      </div>

      {/* Footer */}
      <div style={{
        marginTop: '1.5rem',
        textAlign: 'center',
        fontSize: '0.6875rem',
        color: '#A8A7A7',
      }}>
        {user?.nombre_completo || 'Estudiante'} · v1.1.0
      </div>
    </div>
  )
}

// ============================================================
// CarnetDigital — Componente visual del carnet (responsive móvil)
// ============================================================
function CarnetDigital({ data, qrUrl }: { data: CarnetData; qrUrl: string }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${AZUL} 0%, ${AZUL_OSCURO} 100%)`,
      borderRadius: 20,
      padding: '1.25rem',
      color: '#FFFFFF',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
      position: 'relative',
      overflow: 'hidden',
      width: '100%',
      maxWidth: 360,
      margin: '0 auto',
      boxSizing: 'border-box',
    }}>
      {/* Patrón decorativo */}
      <div style={{
        position: 'absolute',
        top: '-40px', right: '-40px',
        width: '120px', height: '120px',
        background: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '50%',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-20px', left: '-20px',
        width: '80px', height: '80px',
        background: 'rgba(90, 178, 75, 0.15)',
        borderRadius: '50%',
      }} />

      {/* Header del carnet */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        marginBottom: '1rem',
        position: 'relative', zIndex: 1,
      }}>
        <GraduationCap size={18} style={{ flexShrink: 0 }} />
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{ fontSize: '0.5625rem', fontWeight: 600, letterSpacing: '0.06em', opacity: 0.9, whiteSpace: 'nowrap' }}>
            UNIVERSIDAD
          </div>
          <div style={{ fontSize: '0.625rem', fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Ricardo Morales Avilés
          </div>
        </div>
      </div>

      {/* Foto + datos */}
      <div style={{
        display: 'flex',
        gap: '0.75rem',
        marginBottom: '1rem',
        position: 'relative', zIndex: 1,
      }}>
        {/* Foto */}
        <div style={{
          width: 64, height: 64,
          borderRadius: 10,
          background: '#FFFFFF',
          overflow: 'hidden',
          flexShrink: 0,
          border: '2px solid rgba(255, 255, 255, 0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {data.foto ? (
            <img
              src={data.foto}
              alt="Foto"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <IdCard size={28} style={{ color: AZUL }} />
          )}
        </div>

        {/* Datos */}
        <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
          <div style={{
            fontSize: '1rem', fontWeight: 700, lineHeight: 1.2, marginBottom: '0.25rem',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {data.nombre} {data.apellido}
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            fontSize: '0.625rem', opacity: 0.9, marginBottom: '0.25rem',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            <Hash size={10} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{data.carnet}</span>
          </div>
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: '0.25rem',
            fontSize: '0.625rem', opacity: 0.9, lineHeight: 1.3,
          }}>
            <GraduationCap size={10} style={{ marginTop: 2, flexShrink: 0 }} />
            <span style={{
              overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box',
              WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            }}>
              {data.carrera}
            </span>
          </div>
        </div>
      </div>

      {/* QR */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: 16,
        padding: '0.875rem',
        textAlign: 'center',
        position: 'relative', zIndex: 1,
      }}>
        {qrUrl ? (
          <img
            src={qrUrl}
            alt="QR Code"
            style={{
              width: '100%',
              maxWidth: 180,
              height: 'auto',
              margin: '0 auto',
              display: 'block',
            }}
          />
        ) : (
          <div style={{
            width: '100%',
            maxWidth: 180,
            aspectRatio: '1',
            margin: '0 auto',
            background: '#F5F8FA',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: GRIS,
            fontSize: '0.75rem',
          }}>
            Generando QR...
          </div>
        )}
        <div style={{
          fontSize: '0.5625rem',
          color: GRIS,
          marginTop: '0.5rem',
          fontWeight: 600,
          letterSpacing: '0.05em',
        }}>
          ESCANEA AQUÍ
        </div>
      </div>

      {/* Footer del carnet */}
      <div style={{
        marginTop: '0.75rem',
        fontSize: '0.5625rem',
        opacity: 0.8,
        textAlign: 'center',
        position: 'relative', zIndex: 1,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {data.universidad}
      </div>
    </div>
  )
}
