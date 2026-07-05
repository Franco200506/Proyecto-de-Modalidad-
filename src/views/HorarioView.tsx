'use client'
/**
 * HorarioView — Panel de configuración de horario de entrada.
 * Permite al admin definir la hora oficial de entrada y la tolerancia en minutos.
 * Las entradas después de hora + tolerancia se marcan como "TARDÍA".
 */
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import { Clock, Save, Loader2, AlertTriangle, CheckCircle, Info } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const GRIS = '#706F6F'

interface HorarioConfig {
  id?: number
  hora_entrada: string
  tolerancia_min: number
  activo: boolean
}

export function HorarioView() {
  const [config, setConfig] = useState<HorarioConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<HorarioConfig>('/api/horario')
      setConfig(data)
    } catch (err: any) {
      setError(err?.error || 'Error cargando configuración')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function save() {
    if (!config) return
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await apiFetch('/api/horario', {
        method: 'PUT',
        body: JSON.stringify({
          hora_entrada: config.hora_entrada,
          tolerancia_min: config.tolerancia_min,
        }),
      })
      setSuccess('Configuración guardada correctamente')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err?.error || 'Error guardando configuración')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={28} className="spin" style={{ color: AZUL }} />
      </div>
    )
  }

  if (!config) return null

  // Calcular hora límite para mostrar
  const [h, m] = config.hora_entrada.split(':').map(Number)
  const limite = new Date()
  limite.setHours(h, m + config.tolerancia_min, 0, 0)
  const horaLimite = limite.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })

  return (
    <div style={{ padding: '2rem', maxWidth: 640, margin: '0 auto' }} className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#000000', margin: 0, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Clock size={28} style={{ color: AZUL }} />
          Configuración de Horario
        </h1>
        <p style={{ fontSize: '0.875rem', color: GRIS, margin: '0.375rem 0 0' }}>
          Define la hora oficial de entrada y la tolerancia para marcar tardías
        </p>
      </div>

      {/* Card de configuración */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.08)', border: '1px solid rgba(220, 53, 69, 0.2)',
            borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.25rem',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            color: '#B02A37', fontSize: '0.8125rem',
          }}>
            <AlertTriangle size={16} /> {error}
          </div>
        )}
        {success && (
          <div style={{
            background: 'rgba(90, 178, 75, 0.08)', border: '1px solid rgba(90, 178, 75, 0.2)',
            borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.25rem',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            color: '#3F8A33', fontSize: '0.8125rem',
          }}>
            <CheckCircle size={16} /> {success}
          </div>
        )}

        {/* Hora de entrada */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block', fontSize: '0.75rem', color: '#000000',
            marginBottom: '0.5rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            Hora Oficial de Entrada
          </label>
          <input
            type="time"
            className="input-glass"
            value={config.hora_entrada}
            onChange={(e) => setConfig({ ...config, hora_entrada: e.target.value })}
            disabled={saving}
            style={{ fontSize: '1.25rem', padding: '0.75rem 1rem', width: 'auto', minWidth: 200 }}
          />
          <div style={{ fontSize: '0.75rem', color: GRIS, marginTop: '0.375rem' }}>
            Hora a la que se considera el inicio oficial de clases
          </div>
        </div>

        {/* Tolerancia */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block', fontSize: '0.75rem', color: '#000000',
            marginBottom: '0.5rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            Tolerancia (minutos)
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input
              type="number"
              className="input-glass"
              value={config.tolerancia_min}
              onChange={(e) => setConfig({ ...config, tolerancia_min: parseInt(e.target.value) || 0 })}
              disabled={saving}
              min={0}
              max={120}
              style={{ fontSize: '1.25rem', padding: '0.75rem 1rem', width: 100 }}
            />
            <span style={{ fontSize: '0.875rem', color: GRIS, fontWeight: 500 }}>minutos</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: GRIS, marginTop: '0.375rem' }}>
            Minutos de gracia antes de marcar como TARDÍA (0-120)
          </div>
        </div>

        {/* Resumen visual */}
        <div style={{
          background: '#F5F7FA', borderRadius: 12, padding: '1.25rem',
          marginBottom: '1.5rem', border: '1px solid #E0E2E5',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Info size={16} style={{ color: AZUL }} />
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#000000' }}>Cómo funciona</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
              <span className="badge badge-puntual" style={{ minWidth: 70, textAlign: 'center' }}>PUNTUAL</span>
              <span style={{ color: '#000000' }}>
                Entrada antes de las <strong>{horaLimite}</strong> (hora + {config.tolerancia_min} min de tolerancia)
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
              <span className="badge badge-tardia" style={{ minWidth: 70, textAlign: 'center' }}>TARDÍA</span>
              <span style={{ color: '#000000' }}>
                Entrada después de las <strong>{horaLimite}</strong> → se marca en amarillo
              </span>
            </div>
          </div>
        </div>

        {/* Botón guardar */}
        <button
          className="btn-primary"
          onClick={save}
          disabled={saving}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.875rem' }}
        >
          {saving ? (
            <><Loader2 size={18} className="spin" /> Guardando...</>
          ) : (
            <><Save size={18} /> Guardar Configuración</>
          )}
        </button>
      </div>
    </div>
  )
}
