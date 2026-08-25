'use client'
/**
 * SolicitudesView — Vista para que el admin gestione las solicitudes
 * de recuperación de contraseña enviadas por los usuarios.
 */
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import {
  KeyRound, RefreshCw, CheckCircle, XCircle, Clock, User, Mail, Phone,
  AlertTriangle, Loader2, Calendar, MapPin, Monitor,
} from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const AMARILLO = '#F5A623'
const ROJO = '#DC3545'
const GRIS = '#706F6F'

interface Solicitud {
  id: number
  username: string
  nombre_completo: string
  motivo: string
  estado: 'pendiente' | 'atendida' | 'rechazada'
  ip_solicitante: string | null
  user_agent: string | null
  creado_en: string
  atendida_en: string | null
}

interface UsuarioSolicitado {
  id: number
  username: string
  nombre_completo: string
  rol: string
  estado: string
}

export function SolicitudesView() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filtro, setFiltro] = useState<'pendientes' | 'atendidas' | 'todas'>('pendientes')

  const cargar = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<Solicitud[]>('/api/solicitudes-recuperacion')
      setSolicitudes(data)
    } catch (err: any) {
      setError(err?.error || 'Error cargando solicitudes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const filtradas = solicitudes.filter(s => {
    if (filtro === 'pendientes') return s.estado === 'pendiente'
    if (filtro === 'atendidas') return s.estado !== 'pendiente'
    return true
  })

  const pendientesCount = solicitudes.filter(s => s.estado === 'pendiente').length

  async function atender(solicitud: Solicitud, nuevoEstado: 'atendida' | 'rechazada') {
    try {
      await apiFetch(`/api/solicitudes-recuperacion/${solicitud.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nuevoEstado }),
      })
      await cargar()
    } catch (err: any) {
      setError(err?.error || 'Error al actualizar la solicitud')
    }
  }

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#000000', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <KeyRound size={28} style={{ color: AZUL }} />
            Solicitudes de Recuperación
          </h1>
          <p style={{ fontSize: '0.875rem', color: GRIS, margin: '0.375rem 0 0' }}>
            Gestiona las solicitudes de usuarios que olvidaron su contraseña
          </p>
        </div>
        <button className="btn-blue" onClick={cargar} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Recargar
        </button>
      </div>

      {/* Stats rápidas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.6875rem', color: GRIS, textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Pendientes</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: AMARILLO, marginTop: '0.25rem' }}>{pendientesCount}</div>
        </div>
        <div className="glass-card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.6875rem', color: GRIS, textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Total</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: AZUL, marginTop: '0.25rem' }}>{solicitudes.length}</div>
        </div>
        <div className="glass-card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.6875rem', color: GRIS, textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Atendidas</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: VERDE, marginTop: '0.25rem' }}>{solicitudes.filter(s => s.estado === 'atendida').length}</div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {([
          { key: 'pendientes', label: 'Pendientes', count: pendientesCount },
          { key: 'atendidas', label: 'Atendidas', count: solicitudes.filter(s => s.estado !== 'pendiente').length },
          { key: 'todas', label: 'Todas', count: solicitudes.length },
        ] as const).map(f => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 8,
              border: `1.5px solid ${filtro === f.key ? AZUL : '#D0D3D6'}`,
              background: filtro === f.key ? AZUL : '#FFFFFF',
              color: filtro === f.key ? '#FFFFFF' : '#000000',
              fontWeight: 600,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              transition: 'all 0.2s',
            }}
          >
            {f.label}
            <span style={{
              background: filtro === f.key ? 'rgba(255,255,255,0.25)' : '#F0F2F4',
              padding: '0.125rem 0.5rem',
              borderRadius: 999,
              fontSize: '0.6875rem',
              minWidth: 20,
              textAlign: 'center',
            }}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div style={{
          background: 'rgba(220, 53, 69, 0.08)',
          border: '1.5px solid rgba(220, 53, 69, 0.25)',
          borderRadius: 10,
          padding: '0.875rem 1rem',
          marginBottom: '1rem',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          color: '#B02A37', fontSize: '0.875rem',
        }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Lista de solicitudes */}
      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: GRIS }}>
          <Loader2 size={32} className="spin" style={{ margin: '0 auto 0.5rem' }} />
          Cargando solicitudes...
        </div>
      ) : filtradas.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <KeyRound size={48} style={{ color: GRIS, margin: '0 auto 0.75rem' }} />
          <h3 style={{ margin: '0 0 0.375rem', color: '#000000' }}>No hay solicitudes</h3>
          <p style={{ color: GRIS, fontSize: '0.875rem', margin: 0 }}>
            {filtro === 'pendientes' ? 'No hay solicitudes pendientes de atención.' : 'No hay solicitudes en este filtro.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtradas.map((s) => (
            <SolicitudCard key={s.id} solicitud={s} onAtender={atender} />
          ))}
        </div>
      )}

      {/* Info de contacto institucional */}
      <div className="glass-card" style={{
        padding: '1.25rem', marginTop: '1.5rem',
        background: 'rgba(0, 157, 213, 0.04)',
        borderLeft: '4px solid ' + AZUL,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#000000', fontSize: '0.8125rem', fontWeight: 600 }}>
          <Mail size={14} style={{ color: AZUL }} /> Información de contacto institucional
        </div>
        <div style={{ fontSize: '0.8125rem', color: '#404040', lineHeight: 1.7 }}>
          Esta información se muestra a los usuarios en el formulario de "Olvidé mi contraseña":<br />
          <strong>Correo:</strong> administracion@unahur.edu<br />
          <strong>Teléfono:</strong> +502 2222-3333<br />
          <strong>Horario:</strong> Lunes a Viernes, 8:00 AM - 5:00 PM
        </div>
      </div>
    </div>
  )
}

// ============================================================
// TARJETA DE SOLICITUD
// ============================================================
function SolicitudCard({ solicitud, onAtender }: {
  solicitud: Solicitud
  onAtender: (s: Solicitud, estado: 'atendida' | 'rechazada') => void
}) {
  const [usuario, setUsuario] = useState<UsuarioSolicitado | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [nuevaPassword, setNuevaPassword] = useState('')
  const [showResetForm, setShowResetForm] = useState(false)
  const [reseting, setReseting] = useState(false)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    async function cargarUsuario() {
      try {
        // Buscar el usuario por username (endpoint admin)
        const data = await apiFetch<UsuarioSolicitado>(`/api/usuarios?username=${encodeURIComponent(solicitud.username)}`)
        setUsuario(data)
      } catch (err) {
        setUsuario(null)
      } finally {
        setLoadingUser(false)
      }
    }
    cargarUsuario()
  }, [solicitud.username])

  async function restablecerPassword() {
    if (!usuario) return
    if (!nuevaPassword || nuevaPassword.length < 6) {
      setMensaje('La contraseña debe tener al menos 6 caracteres')
      return
    }
    setReseting(true)
    setMensaje('')
    try {
      await apiFetch(`/api/usuarios/${usuario.id}`, {
        method: 'PUT',
        body: JSON.stringify({ password: nuevaPassword }),
      })
      // Marcar solicitud como atendida
      await onAtender(solicitud, 'atendida')
      setShowResetForm(false)
      setNuevaPassword('')
      setMensaje('Contraseña restablecida y solicitud marcada como atendida.')
    } catch (err: any) {
      setMensaje(err?.error || 'Error al restablecer la contraseña')
    } finally {
      setReseting(false)
    }
  }

  const fechaFormateada = new Date(solicitud.creado_en).toLocaleString('es-GT', {
    timeZone: 'America/Guatemala',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

  const estadoBadge = {
    pendiente: { bg: 'rgba(245, 166, 35, 0.12)', color: '#8B6B1F', label: 'PENDIENTE' },
    atendida: { bg: 'rgba(90, 178, 75, 0.12)', color: '#3F8A33', label: 'ATENDIDA' },
    rechazada: { bg: 'rgba(220, 53, 69, 0.12)', color: '#B02A37', label: 'RECHAZADA' },
  }[solicitud.estado]

  return (
    <div className="glass-card" style={{
      padding: '1.25rem 1.5rem',
      borderLeft: `4px solid ${
        solicitud.estado === 'pendiente' ? AMARILLO :
        solicitud.estado === 'atendida' ? VERDE : ROJO
      }`,
    }}>
      {/* Header de la tarjeta */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.875rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 40, height: 40,
            borderRadius: 10,
            background: estadoBadge.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <User size={18} style={{ color: estadoBadge.color }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#000000', fontSize: '0.9375rem' }}>
              {solicitud.nombre_completo}
            </div>
            <div style={{ fontSize: '0.75rem', color: GRIS, fontFamily: 'Courier New, monospace' }}>
              @{solicitud.username}
            </div>
          </div>
        </div>
        <span style={{
          background: estadoBadge.bg,
          color: estadoBadge.color,
          padding: '0.25rem 0.75rem',
          borderRadius: 999,
          fontSize: '0.6875rem',
          fontWeight: 700,
          letterSpacing: '0.04em',
        }}>
          {estadoBadge.label}
        </span>
      </div>

      {/* Motivo */}
      <div style={{
        background: '#F5F8FA',
        border: '1px solid #E0E2E5',
        borderRadius: 8,
        padding: '0.75rem 1rem',
        marginBottom: '0.875rem',
      }}>
        <div style={{ fontSize: '0.6875rem', color: GRIS, textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.375rem' }}>
          Motivo de la solicitud
        </div>
        <div style={{ fontSize: '0.875rem', color: '#000000', lineHeight: 1.5 }}>
          {solicitud.motivo}
        </div>
      </div>

      {/* Metadata */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '0.875rem', fontSize: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: GRIS }}>
          <Calendar size={12} /> {fechaFormateada}
        </div>
        {solicitud.ip_solicitante && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: GRIS }}>
            <MapPin size={12} /> IP: {solicitud.ip_solicitante}
          </div>
        )}
        {solicitud.user_agent && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: GRIS, fontSize: '0.6875rem' }}>
            <Monitor size={12} /> {solicitud.user_agent.substring(0, 60)}{solicitud.user_agent.length > 60 ? '...' : ''}
          </div>
        )}
      </div>

      {/* Info del usuario encontrado */}
      {loadingUser ? (
        <div style={{ fontSize: '0.75rem', color: GRIS, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Loader2 size={12} className="spin" /> Verificando usuario...
        </div>
      ) : usuario ? (
        <div style={{
          background: 'rgba(90, 178, 75, 0.06)',
          border: '1px solid rgba(90, 178, 75, 0.2)',
          borderRadius: 8,
          padding: '0.625rem 0.875rem',
          marginBottom: '0.875rem',
          fontSize: '0.75rem',
          color: '#3F8A33',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
        }}>
          <CheckCircle size={14} />
          Usuario verificado: <strong>{usuario.nombre_completo}</strong> · Rol: {usuario.rol} · Estado: {usuario.estado}
        </div>
      ) : (
        <div style={{
          background: 'rgba(220, 53, 69, 0.06)',
          border: '1px solid rgba(220, 53, 69, 0.2)',
          borderRadius: 8,
          padding: '0.625rem 0.875rem',
          marginBottom: '0.875rem',
          fontSize: '0.75rem',
          color: '#B02A37',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
        }}>
          <AlertTriangle size={14} />
          El usuario ya no existe en el sistema.
        </div>
      )}

      {/* Formulario de reset (si se activa) */}
      {showResetForm && usuario && (
        <div style={{
          background: '#F5F8FA',
          border: '1.5px solid ' + AZUL,
          borderRadius: 10,
          padding: '1rem',
          marginBottom: '0.875rem',
        }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#000000', marginBottom: '0.5rem' }}>
            Restablecer contraseña para <strong>@{solicitud.username}</strong>
          </div>
          <input
            type="text"
            className="input-glass"
            placeholder="Nueva contraseña temporal (mín. 6 caracteres)"
            value={nuevaPassword}
            onChange={(e) => setNuevaPassword(e.target.value)}
            style={{ marginBottom: '0.625rem', fontFamily: 'Courier New, monospace' }}
            autoFocus
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn-success"
              onClick={restablecerPassword}
              disabled={reseting}
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}
            >
              {reseting ? <Loader2 size={14} className="spin" /> : <CheckCircle size={14} />}
              Confirmar y restablecer
            </button>
            <button
              onClick={() => { setShowResetForm(false); setNuevaPassword(''); setMensaje('') }}
              style={{
                padding: '0.5rem 1rem',
                background: '#F0F2F4', color: '#000000',
                border: '1px solid #D0D3D6',
                borderRadius: 8, fontWeight: 600, fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {mensaje && (
        <div style={{
          fontSize: '0.75rem', color: VERDE, marginBottom: '0.5rem',
          display: 'flex', alignItems: 'center', gap: '0.375rem',
        }}>
          <CheckCircle size={12} /> {mensaje}
        </div>
      )}

      {/* Acciones */}
      {solicitud.estado === 'pendiente' && usuario && !showResetForm && (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className="btn-primary"
            onClick={() => setShowResetForm(true)}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}
          >
            <KeyRound size={14} /> Restablecer contraseña
          </button>
          <button
            onClick={() => onAtender(solicitud, 'rechazada')}
            style={{
              padding: '0.5rem 1rem',
              background: '#FFFFFF', color: ROJO,
              border: `1.5px solid ${ROJO}`,
              borderRadius: 8, fontWeight: 600, fontSize: '0.8125rem',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.375rem',
            }}
          >
            <XCircle size={14} /> Rechazar
          </button>
        </div>
      )}
    </div>
  )
}
