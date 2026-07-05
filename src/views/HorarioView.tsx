'use client'
/**
 * HorarioView — Panel de configuración de horario de entrada.
 * Permite al admin definir la hora oficial de entrada (con AM/PM) y la tolerancia.
 */
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import { Clock, Save, Loader2, AlertTriangle, CheckCircle, Info } from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const GRIS = '#706F6F'

interface HorarioConfig {
  id?: number
  hora_entrada: string // formato 24h: "07:00"
  tolerancia_min: number
  activo: boolean
}

export function HorarioView() {
  const [config, setConfig] = useState<HorarioConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Campos AM/PM separados
  const [hora12, setHora12] = useState('7')
  const [minuto, setMinuto] = useState('00')
  const [periodo, setPeriodo] = useState<'AM' | 'PM'>('AM')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<HorarioConfig>('/api/horario')
      setConfig(data)
      // Convertir 24h a AM/PM
      const [h, m] = data.hora_entrada.split(':').map(Number)
      if (h === 0) {
        setHora12('12'); setPeriodo('AM')
      } else if (h < 12) {
        setHora12(String(h)); setPeriodo('AM')
      } else if (h === 12) {
        setHora12('12'); setPeriodo('PM')
      } else {
        setHora12(String(h - 12)); setPeriodo('PM')
      }
      setMinuto(String(m).padStart(2, '0'))
    } catch (err: any) {
      setError(err?.error || 'Error cargando configuración')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Convertir AM/PM a formato 24h
  function to24h(h: string, m: string, p: 'AM' | 'PM'): string {
    let hora = parseInt(h)
    if (p === 'AM') {
      if (hora === 12) hora = 0
    } else {
      if (hora !== 12) hora += 12
    }
    return `${String(hora).padStart(2, '0')}:${m}`
  }

  async function save() {
    if (!config) return
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const hora24 = to24h(hora12, minuto, periodo)
      await apiFetch('/api/horario', {
        method: 'PUT',
        body: JSON.stringify({
          hora_entrada: hora24,
          tolerancia_min: config.tolerancia_min,
        }),
      })
      setConfig({ ...config, hora_entrada: hora24 })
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
  const hora24Actual = to24h(hora12, minuto, periodo)
  const [h, m] = hora24Actual.split(':').map(Number)
  const limite = new Date()
  limite.setHours(h, m + config.tolerancia_min, 0, 0)
  const horaLimite12 = limite.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })

  // Mostrar hora configurada en formato 12h
  const horaConfigurada12 = new Date()
  horaConfigurada12.setHours(h, m, 0, 0)
  const horaConfigStr = horaConfigurada12.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })

  const horas = Array.from({ length: 12 }, (_, i) => String(i + 1))
  const minutos = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']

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

        {/* Hora de entrada con AM/PM */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block', fontSize: '0.75rem', color: '#000000',
            marginBottom: '0.5rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            Hora Oficial de Entrada
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {/* Hora */}
            <select
              className="input-glass"
              value={hora12}
              onChange={(e) => setHora12(e.target.value)}
              disabled={saving}
              style={{ fontSize: '1.25rem', padding: '0.625rem 0.75rem', width: 80, textAlign: 'center' }}
            >
              {horas.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: GRIS }}>:</span>
            {/* Minuto */}
            <select
              className="input-glass"
              value={minuto}
              onChange={(e) => setMinuto(e.target.value)}
              disabled={saving}
              style={{ fontSize: '1.25rem', padding: '0.625rem 0.75rem', width: 80, textAlign: 'center' }}
            >
              {minutos.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            {/* AM/PM */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <button
                type="button"
                onClick={() => setPeriodo('AM')}
                disabled={saving}
                style={{
                  padding: '0.375rem 0.875rem', borderRadius: 8,
                  background: periodo === 'AM' ? `${AZUL}` : '#F0F2F4',
                  color: periodo === 'AM' ? '#FFFFFF' : '#000000',
                  border: `1.5px solid ${periodo === 'AM' ? AZUL : '#D0D3D6'}`,
                  fontWeight: 700, fontSize: '0.8125rem', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => setPeriodo('PM')}
                disabled={saving}
                style={{
                  padding: '0.375rem 0.875rem', borderRadius: 8,
                  background: periodo === 'PM' ? `${AZUL}` : '#F0F2F4',
                  color: periodo === 'PM' ? '#FFFFFF' : '#000000',
                  border: `1.5px solid ${periodo === 'PM' ? AZUL : '#D0D3D6'}`,
                  fontWeight: 700, fontSize: '0.8125rem', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                PM
              </button>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: GRIS, marginTop: '0.5rem' }}>
            Hora configurada: <strong style={{ color: '#000000' }}>{horaConfigStr}</strong> (formato 24h: {hora24Actual})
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
              style={{ fontSize: '1.25rem', padding: '0.625rem 1rem', width: 100 }}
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
              <span className="badge badge-puntual" style={{ minWidth: 80, textAlign: 'center' }}>PUNTUAL</span>
              <span style={{ color: '#000000' }}>
                Entrada antes de las <strong>{horaLimite12}</strong> ({horaConfigStr} + {config.tolerancia_min} min)
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
              <span className="badge badge-tardia" style={{ minWidth: 80, textAlign: 'center' }}>TARDÍA</span>
              <span style={{ color: '#000000' }}>
                Entrada después de las <strong>{horaLimite12}</strong> → badge amarillo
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
