'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { User, Lock, AlertTriangle, Loader2, KeyRound, X, CheckCircle, Mail, Phone } from 'lucide-react'

const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const VERDE = '#5AB24B'
const VERDE_OSCURO = '#3F8A33'
const NEGRO = '#000000'

export function LoginView() {
  const { login, user } = useAuth()
  const { setView } = useNav()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showRecuperar, setShowRecuperar] = useState(false)

  useEffect(() => {
    if (user) {
      redirectUser(user.rol)
    }
  }, [user])

  function redirectUser(rol: 'admin' | 'guardia') {
    if (rol === 'admin') setView('admin-dashboard')
    else if (rol === 'guardia') setView('guardia-lector')
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('Por favor ingrese usuario y contraseña')
      return
    }
    setLoading(true)
    try {
      const u = await login(username.trim(), password)
      redirectUser(u.rol)
    } catch (err: any) {
      setError(err?.error || 'Error al iniciar sesión. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${AZUL} 0%, ${AZUL_OSCURO} 50%, ${VERDE_OSCURO} 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Patrón decorativo sutil */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 15% 25%, rgba(255,255,255,0.06) 0%, transparent 50%),
          radial-gradient(circle at 85% 75%, rgba(90, 178, 75, 0.08) 0%, transparent 50%)
        `,
      }} />

      {/* Banda lateral decorativa */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: 6, background: VERDE,
      }} />

      <div
        className="fade-in"
        style={{
          maxWidth: 420,
          width: '100%',
          padding: '2.75rem',
          position: 'relative',
          zIndex: 1,
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Header con logo de la universidad */}
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div style={{
            width: 90,
            height: 90,
            margin: '0 auto 1.25rem',
            borderRadius: 16,
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(0, 157, 213, 0.15)',
            border: '2px solid #E0E2E5',
            overflow: 'hidden',
          }}>
            <img
              src="/logo-universidad.png"
              alt="Logo Universidad"
              style={{ width: '80%', height: '80%', objectFit: 'contain' }}
            />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: NEGRO, marginBottom: '0.375rem', letterSpacing: '-0.02em' }}>
            Control de Asistencia
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#706F6F', fontWeight: 500, marginBottom: '0.125rem' }}>
            Universidad Nacional Multidisciplinaria
          </p>
          <p style={{ fontSize: '0.75rem', color: '#A8A7A7', fontWeight: 500 }}>
            Ricardo Morales Avilés
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.06)',
            border: '1.5px solid rgba(220, 53, 69, 0.2)',
            borderRadius: 10,
            padding: '0.875rem 1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            color: '#B02A37',
            fontSize: '0.8125rem',
            fontWeight: 500,
          }}>
            <AlertTriangle size={16} flexShrink={0} />
            {error}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block', fontSize: '0.75rem', color: NEGRO,
              marginBottom: '0.5rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              Usuario
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
              <input
                type="text"
                className="input-glass"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingrese su usuario"
                autoComplete="username"
                style={{ paddingLeft: '2.5rem' }}
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.75rem' }}>
            <label style={{
              display: 'block', fontSize: '0.75rem', color: NEGRO,
              marginBottom: '0.5rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
              <input
                type="password"
                className="input-glass"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese su contraseña"
                autoComplete="current-password"
                style={{ paddingLeft: '2.5rem' }}
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.875rem' }}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin" />
                Ingresando...
              </>
            ) : (
              'Ingresar'
            )}
          </button>
        </form>

        {/* Link de recuperar contraseña */}
        <div style={{
          marginTop: '1.5rem',
          textAlign: 'center',
        }}>
          <button
            type="button"
            onClick={() => setShowRecuperar(true)}
            style={{
              background: 'none',
              border: 'none',
              color: AZUL,
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.25rem 0.5rem',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = AZUL_OSCURO)}
            onMouseLeave={(e) => (e.currentTarget.style.color = AZUL)}
          >
            <KeyRound size={14} />
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <div style={{
          marginTop: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid #E8EAEC',
          fontSize: '0.6875rem',
          color: '#A8A7A7',
          textAlign: 'center',
          fontWeight: 500,
        }}>
          Sistema de Control de Asistencia · v1.0.0
        </div>
      </div>

      {/* Modal de recuperar contraseña */}
      {showRecuperar && (
        <RecuperarPasswordModal onClose={() => setShowRecuperar(false)} />
      )}
    </div>
  )
}

// ============================================================
// MODAL: Recuperar contraseña
// ============================================================
function RecuperarPasswordModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<'instrucciones' | 'form' | 'enviado'>('instrucciones')
  const [username, setUsername] = useState('')
  const [nombreCompleto, setNombreCompleto] = useState('')
  const [motivo, setMotivo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function verificarUsuario(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!username.trim()) {
      setError('Ingrese su nombre de usuario')
      return
    }
    setLoading(true)
    try {
      // Verificar que el usuario existe consultando el endpoint público
      const res = await fetch('/api/auth/verificar-usuario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Usuario no encontrado en el sistema')
        return
      }
      // Usuario verificado: pasar al formulario de solicitud
      setStep('form')
    } catch (err: any) {
      setError('Error de conexión. Inténtelo nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  async function enviarSolicitud(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!nombreCompleto.trim() || !motivo.trim()) {
      setError('Complete todos los campos para enviar la solicitud')
      return
    }
    setLoading(true)
    try {
      // Enviar solicitud de recuperación al sistema
      const res = await fetch('/api/auth/solicitar-recuperacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          nombre_completo: nombreCompleto.trim(),
          motivo: motivo.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Error al enviar la solicitud')
        return
      }
      setStep('enviado')
    } catch (err: any) {
      setError('Error de conexión. Inténtelo nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fade-in"
        style={{
          maxWidth: 480,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#FFFFFF',
          borderRadius: 16,
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.35)',
          position: 'relative',
        }}
      >
        {/* Header del modal */}
        <div style={{
          padding: '1.5rem 1.75rem 1.25rem',
          borderBottom: '1px solid #E8EAEC',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}>
          <div style={{
            width: 40, height: 40,
            borderRadius: 10,
            background: `${AZUL}15`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <KeyRound size={20} style={{ color: AZUL }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: NEGRO }}>
              Recuperar contraseña
            </h3>
            <p style={{ margin: '0.125rem 0 0', fontSize: '0.75rem', color: '#706F6F' }}>
              {step === 'instrucciones' && 'Sigue los pasos para restablecer tu acceso'}
              {step === 'form' && 'Verifica tu identidad'}
              {step === 'enviado' && 'Solicitud enviada'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '0.375rem', borderRadius: 8, color: '#706F6F',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Contenido del modal */}
        <div style={{ padding: '1.5rem 1.75rem' }}>
          {error && (
            <div style={{
              background: 'rgba(220, 53, 69, 0.06)',
              border: '1.5px solid rgba(220, 53, 69, 0.2)',
              borderRadius: 10,
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              color: '#B02A37', fontSize: '0.8125rem', fontWeight: 500,
            }}>
              <AlertTriangle size={16} flexShrink={0} />
              {error}
            </div>
          )}

          {/* Paso 1: Instrucciones */}
          {step === 'instrucciones' && (
            <>
              <div style={{
                background: '#F5F8FA',
                border: '1px solid #E0E2E5',
                borderRadius: 12,
                padding: '1rem 1.125rem',
                marginBottom: '1.25rem',
              }}>
                <p style={{ margin: '0 0 0.75rem', fontSize: '0.8125rem', color: NEGRO, fontWeight: 600 }}>
                  ¿Cómo funciona la recuperación de contraseña?
                </p>
                <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8125rem', color: '#404040', lineHeight: 1.7 }}>
                  <li style={{ marginBottom: '0.375rem' }}>Ingresa tu nombre de usuario para verificar que existe en el sistema.</li>
                  <li style={{ marginBottom: '0.375rem' }}>Completa el formulario con tu nombre completo y el motivo de la solicitud.</li>
                  <li style={{ marginBottom: '0.375rem' }}>El administrador recibirá tu solicitud y restablecerá tu contraseña.</li>
                  <li>Recibirás tu nueva contraseña temporal a través del canal institucional.</li>
                </ol>
              </div>

              <div style={{
                background: 'rgba(0, 157, 213, 0.05)',
                border: '1px solid rgba(0, 157, 213, 0.2)',
                borderRadius: 10,
                padding: '0.875rem 1rem',
                marginBottom: '1.25rem',
                fontSize: '0.8125rem',
                color: NEGRO,
              }}>
                <div style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  <Mail size={14} style={{ color: AZUL }} /> Contacto del administrador
                </div>
                <div style={{ color: '#404040', lineHeight: 1.6 }}>
                  Correo: <strong>administracion@unahur.edu</strong><br />
                  Teléfono: <strong>+502 2222-3333</strong><br />
                  Horario: Lunes a Viernes, 8:00 AM - 5:00 PM
                </div>
              </div>

              <form onSubmit={verificarUsuario}>
                <label style={{
                  display: 'block', fontSize: '0.75rem', color: NEGRO,
                  marginBottom: '0.5rem', fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Usuario
                </label>
                <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                  <User size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
                  <input
                    type="text"
                    className="input-glass"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingrese su usuario"
                    autoComplete="username"
                    style={{ paddingLeft: '2.5rem' }}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}
                >
                  {loading ? (
                    <><Loader2 size={16} className="spin" /> Verificando...</>
                  ) : (
                    'Continuar'
                  )}
                </button>
              </form>
            </>
          )}

          {/* Paso 2: Formulario de verificación */}
          {step === 'form' && (
            <>
              <div style={{
                background: 'rgba(90, 178, 75, 0.08)',
                border: '1px solid rgba(90, 178, 75, 0.25)',
                borderRadius: 10,
                padding: '0.75rem 1rem',
                marginBottom: '1.25rem',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.8125rem', color: '#3F8A33',
              }}>
                <CheckCircle size={16} flexShrink={0} />
                Usuario <strong>{username}</strong> verificado. Completa tus datos.
              </div>

              <form onSubmit={enviarSolicitud}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block', fontSize: '0.75rem', color: NEGRO,
                    marginBottom: '0.5rem', fontWeight: 600,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    className="input-glass"
                    value={nombreCompleto}
                    onChange={(e) => setNombreCompleto(e.target.value)}
                    placeholder="Ej: Juan Pérez González"
                    style={{ width: '100%' }}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{
                    display: 'block', fontSize: '0.75rem', color: NEGRO,
                    marginBottom: '0.5rem', fontWeight: 600,
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    Motivo de la solicitud
                  </label>
                  <textarea
                    className="input-glass"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Ej: Olvidé mi contraseña y necesito restablecer el acceso para mi turno de hoy."
                    rows={3}
                    style={{ width: '100%', resize: 'none', fontFamily: 'inherit' }}
                    disabled={loading}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.625rem' }}>
                  <button
                    type="button"
                    onClick={() => setStep('instrucciones')}
                    disabled={loading}
                    style={{
                      flex: 1, padding: '0.75rem',
                      background: '#F0F2F4', color: NEGRO,
                      border: '1px solid #D0D3D6',
                      borderRadius: 8, fontWeight: 600, fontSize: '0.875rem',
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                    style={{ flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}
                  >
                    {loading ? (
                      <><Loader2 size={16} className="spin" /> Enviando...</>
                    ) : (
                      'Enviar solicitud'
                    )}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* Paso 3: Confirmación */}
          {step === 'enviado' && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{
                width: 72, height: 72,
                margin: '0 auto 1.25rem',
                borderRadius: '50%',
                background: 'rgba(90, 178, 75, 0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckCircle size={40} style={{ color: VERDE }} />
              </div>
              <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.125rem', fontWeight: 700, color: NEGRO }}>
                ¡Solicitud enviada!
              </h4>
              <p style={{ margin: '0 0 1.25rem', fontSize: '0.875rem', color: '#404040', lineHeight: 1.6 }}>
                Tu solicitud de recuperación de contraseña ha sido registrada en el sistema.
                El administrador la revisará y se pondrá en contacto contigo a través del canal
                institucional para entregarte tu nueva contraseña temporal.
              </p>

              <div style={{
                background: '#F5F8FA',
                border: '1px solid #E0E2E5',
                borderRadius: 10,
                padding: '0.875rem 1rem',
                marginBottom: '1.25rem',
                textAlign: 'left',
                fontSize: '0.8125rem',
              }}>
                <div style={{ marginBottom: '0.375rem' }}>
                  <span style={{ color: '#706F6F', fontWeight: 500 }}>Usuario:</span>{' '}
                  <strong style={{ color: NEGRO }}>{username}</strong>
                </div>
                <div style={{ marginBottom: '0.375rem' }}>
                  <span style={{ color: '#706F6F', fontWeight: 500 }}>Nombre:</span>{' '}
                  <strong style={{ color: NEGRO }}>{nombreCompleto}</strong>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#A8A7A7', marginTop: '0.5rem' }}>
                  Tiempo estimado de respuesta: 24 horas hábiles
                </div>
              </div>

              <div style={{
                background: 'rgba(245, 166, 35, 0.08)',
                border: '1px solid rgba(245, 166, 35, 0.25)',
                borderRadius: 10,
                padding: '0.75rem 1rem',
                marginBottom: '1.25rem',
                display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                fontSize: '0.75rem', color: '#8B6B1F', textAlign: 'left',
              }}>
                <Phone size={14} flexShrink={0} style={{ marginTop: 2 }} />
                <div>
                  <strong>¿Es urgente?</strong> Si necesitas acceso inmediato, contacta directamente al
                  administrador: <strong>+502 2222-3333</strong>
                </div>
              </div>

              <button
                onClick={onClose}
                className="btn-primary"
                style={{ width: '100%', padding: '0.75rem' }}
              >
                Cerrar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
