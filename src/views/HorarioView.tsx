'use client'
/**
 * HorarioView — Panel de configuración de horario de entrada (formato 12h AM/PM).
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
  hora_entrada: string // formato HH:MM 24h en BD
  tolerancia_min: number
  activo: boolean
}

function to12h(hora24: string): { hora: number; minuto: number; ampm: 'AM' | 'PM' } {
  const [h, m] = hora24.split(':').map(Number)
  let ampm: 'AM' | 'PM' = 'AM'
  let hora12 = h
  if (h === 0) { hora12 = 12; ampm = 'AM' }
  else if (h === 12) { hora12 = 12; ampm = 'PM' }
  else if (h > 12) { hora12 = h - 12; ampm = 'PM' }
  return { hora: hora12, minuto: m, ampm }
}

function to24h(hora12: number, minuto: number, ampm: 'AM' | 'PM'): string {
  let h = hora12
  if (ampm === 'AM' && h === 12) h = 0
  if (ampm === 'PM' && h !== 12) h += 12
  return `${String(h).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`
}

function format12h(hora24: string): string {
  const { hora, minuto, ampm } = to12h(hora24)
  return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')} ${ampm}`
}

export function HorarioView() {
  const [config, setConfig] = useState<HorarioConfig | null>(null)
  const [hora12, setHora12] = useState(7)
  const [minuto, setMinuto] = useState(0)
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM')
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
      const t = to12h(data.hora_entrada)
      setHora12(t.hora)
      setMinuto(t.minuto)
      setAmpm(t.ampm)
    } catch (err: any) {
      setError(err?.error || 'Error cargando configuración')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function save() {
    setSaving(true)
    setError('')
    setSuccess('')
    const hora24 = to24h(hora12, minuto, ampm)
    try {
      await apiFetch('/api/horario', {
        method: 'PUT',
        body: JSON.stringify({ hora_entrada: hora24, tolerancia_min: config?.tolerancia_min || 15 }),
      })
      setSuccess('Configuración guardada correctamente')
      setTimeout(() => setSuccess(''), 3000)
      await load()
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

  // Calcular hora límite para mostrar
  const hora24Actual = config ? config.hora_entrada : '07:00'
  const tolerancia = config?.tolerancia_min || 15
  const [h, m] = hora24Actual.split(':').map(Number)
  const limite = new Date()
  limite.setHours(h, m + tolerancia, 0, 0)
  const horaLimite12 = format12h(`${String(limite.getHours()).padStart(2, '0')}:${String(limite.getMinutes()).padStart(2, '0')}`)

  const horas12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const minutos = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]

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

        {/* Hora de entrada — formato 12h AM/PM */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block', fontSize: '0.75rem', color: '#000000',
            marginBottom: '0.5rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            Hora Oficial de Entrada
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            {/* Hora */}
            <select
              className="input-glass"
              value={hora12}
              onChange={(e) => setHora12(parseInt(e.target.value))}
              disabled={saving}
              style={{ fontSize: '1.25rem', padding: '0.625rem 0.875rem', width: 'auto', minWidth: 80, textAlign: 'center' }}
            >
              {horas12.map(h => <option key={h} value={h}>{String(h).padStart(2, '0')}</option>)}
            </select>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: GRIS }}>:</span>
            {/* Minuto */}
            <select
              className="input-glass"
              value={minuto}
              onChange={(e) => setMinuto(parseInt(e.target.value))}
              disabled={saving}
              style={{ fontSize: '1.25rem', padding: '0.625rem 0.875rem', width: 'auto', minWidth: 80, textAlign: 'center' }}
            >
              {minutos.map(m => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
            </select>
            {/* AM/PM */}
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              <button
                type="button"
                onClick={() => setAmpm('AM')}
                disabled={saving}
                style={{
                  padding: '0.625rem 1rem', borderRadius: 10,
                  background: ampm === 'AM' ? AZUL : '#F0F2F4',
                  color: ampm === 'AM' ? '#FFFFFF' : '#000000',
                  border: ampm === 'AM' ? 'none' : '1px solid #D0D3D6',
                  fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => setAmpm('PM')}
                disabled={saving}
                style={{
                  padding: '0.625rem 1rem', borderRadius: 10,
                  background: ampm === 'PM' ? AZUL : '#F0F2F4',
                  color: ampm === 'PM' ? '#FFFFFF' : '#000000',
                  border: ampm === 'PM' ? 'none' : '1px solid #D0D3D6',
                  fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                PM
              </button>
            </div>
          </div>
          {/* Vista previa de la hora seleccionada */}
          <div style={{ fontSize: '0.8125rem', color: AZUL, marginTop: '0.5rem', fontWeight: 600 }}>
            Hora seleccionada: {String(hora12).padStart(2, '0')}:{String(minuto).padStart(2, '0')} {ampm}
            {' '}
            ({to24h(hora12, minuto, ampm)} en formato 24h)
          </div>
          <div style={{ fontSize: '0.75rem', color: GRIS, marginTop: '0.25rem' }}>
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
              value={config?.tolerancia_min ?? 15}
              onChange={(e) => setConfig(config ? { ...config, tolerancia_min: parseInt(e.target.value) || 0 } : null)}
              disabled={saving}
              min={0}
              max={120}
              style={{ fontSize: '1.25rem', padding: '0.625rem 0.875rem', width: 100 }}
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
                Entrada antes de las <strong>{horaLimite12}</strong> (hora + {tolerancia} min de tolerancia)
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
              <span className="badge badge-tardia" style={{ minWidth: 70, textAlign: 'center' }}>TARDÍA</span>
              <span style={{ color: '#000000' }}>
                Entrada después de las <strong>{horaLimite12}</strong> → se marca en amarillo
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
