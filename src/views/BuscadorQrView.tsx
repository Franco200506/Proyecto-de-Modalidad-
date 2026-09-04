'use client'
/**
 * BuscadorQrView — Generador de QR y carnet a partir de cualquier carnet.
 *
 * Flujo:
 * 1. Usuario ingresa un carnet (cualquier formato: con/sin barra, con/sin letra, números, etc.)
 * 2. Se consulta si el estudiante existe en la BD
 * 3. Si existe: muestra la credencial con QR
 * 4. Si NO existe: abre un modal para ingresar los datos del estudiante, lo crea, y luego genera el QR
 */
import { useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante } from '@/lib/types'
import { CARRERAS_DISPONIBLES } from '@/lib/types'
import { CredentialCardV2WithQR as CredentialCardV2, imprimirCredencialV2 } from '@/components/feature/CredentialCardV2'
import { PhotoUploader, ColorPicker, TemplatePicker, CustomTemplateUploader, QrPositionSelector } from '@/components/feature/StudentFormFields'
import {
  QrCode, Search, Download, Printer, RotateCcw, AlertCircle, Loader2,
  X, Plus, UserPlus,
} from 'lucide-react'

type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; estudiante: Estudiante; qrDataUrl: string }
  | { kind: 'not-found'; carnet: string }
  | { kind: 'error'; message: string; hint?: string }

const ESTADOS = ['activo', 'inactivo', 'suspendido'] as const

export function BuscadorQrView() {
  const [carnetInput, setCarnetInput] = useState('')
  const [state, setState] = useState<SearchState>({ kind: 'idle' })

  // Modal de creación de estudiante
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createForm, setCreateForm] = useState<Estudiante>(blankCreateForm())
  const [createError, setCreateError] = useState('')
  const [createLoading, setCreateLoading] = useState(false)

  function blankCreateForm(): Estudiante {
    return {
      carnet: '', nombre: '', apellido: '', carrera: CARRERAS_DISPONIBLES[0],
      universidad: 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés',
      correo: '', telefono: '', foto: null, color_tarjeta: 'azul',
      template: 'minimalista', custom_template_image: null, custom_qr_position: 'bottom-right',
      estado: 'activo',
    }
  }

  const generar = useCallback(async () => {
    const carnet = carnetInput.trim()

    if (!carnet) {
      setState({
        kind: 'error',
        message: 'Ingresa un carnet para continuar',
        hint: 'Puedes ingresar cualquier formato: con o sin barra, con o sin letras, solo números, etc.',
      })
      return
    }

    setState({ kind: 'loading' })

    try {
      // Buscar estudiante por query param (soporta cualquier formato de carnet)
      const estudiante = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(carnet)}`)

      // Si llega aquí, el estudiante existe → generar QR
      try {
        const qrRes = await apiFetch<{ qrDataUrl: string }>('/api/qr/generar', {
          method: 'POST',
          body: JSON.stringify({ carnet: estudiante.carnet }),
        })
        setState({ kind: 'success', estudiante, qrDataUrl: qrRes.qrDataUrl })
      } catch (qrErr: any) {
        setState({
          kind: 'error',
          message: 'El estudiante existe pero no se pudo generar el QR',
          hint: qrErr?.error || 'Inténtalo de nuevo',
        })
      }
    } catch (err: any) {
      const status = err?.status
      if (status === 404) {
        // Estudiante no existe → abrir modal para crearlo
        setState({ kind: 'not-found', carnet })
        setCreateForm({ ...blankCreateForm(), carnet })
        setCreateError('')
        setShowCreateModal(true)
      } else if (status === 401 || status === 403) {
        setState({
          kind: 'error',
          message: 'No tienes permisos para realizar esta acción',
          hint: 'Inicia sesión nuevamente con una cuenta de administrador',
        })
      } else if (!navigator.onLine) {
        setState({
          kind: 'error',
          message: 'Error de conexión',
          hint: 'Verifica tu red e inténtalo de nuevo',
        })
      } else {
        setState({
          kind: 'error',
          message: err?.error || 'Error del servidor. Inténtalo más tarde.',
        })
      }
    }
  }, [carnetInput])

  async function crearEstudianteYGenerarQR() {
    setCreateError('')
    if (!createForm.carnet || !createForm.nombre || !createForm.apellido || !createForm.carrera || !createForm.correo) {
      setCreateError('Faltan campos requeridos (nombre, apellido, carrera, correo)')
      return
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(createForm.correo)) {
      setCreateError('Correo electrónico inválido')
      return
    }

    setCreateLoading(true)
    try {
      // Crear el estudiante
      const created = await apiFetch<Estudiante>('/api/estudiantes', {
        method: 'POST',
        body: JSON.stringify(createForm),
      })

      // Generar el QR
      const qrRes = await apiFetch<{ qrDataUrl: string }>('/api/qr/generar', {
        method: 'POST',
        body: JSON.stringify({ carnet: created.carnet }),
      })

      setShowCreateModal(false)
      setState({ kind: 'success', estudiante: created, qrDataUrl: qrRes.qrDataUrl })
    } catch (err: any) {
      const status = err?.status
      if (status === 400) {
        setCreateError(err?.error || 'Ya existe un estudiante con ese carnet')
      } else if (status === 403) {
        setCreateError('No tienes permisos para crear estudiantes')
      } else {
        setCreateError(err?.error || 'Error creando el estudiante')
      }
    } finally {
      setCreateLoading(false)
    }
  }

  function descargarQR() {
    if (state.kind !== 'success') return
    const a = document.createElement('a')
    a.href = state.qrDataUrl
    a.download = `QR_${state.estudiante.carnet}.png`
    a.click()
  }

  function buscarOtro() {
    setCarnetInput('')
    setState({ kind: 'idle' })
  }

  function cancelarCreacion() {
    setShowCreateModal(false)
    setState({ kind: 'idle' })
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      generar()
    }
  }

  const isLoading = state.kind === 'loading'
  const isSuccess = state.kind === 'success'
  const isError = state.kind === 'error'
  const isIdle = state.kind === 'idle'

  return (
    <div style={{ padding: '2rem', maxWidth: 720, margin: '0 auto' }} className="fade-in">
      {/* Encabezado */}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#000000', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
        <QrCode size={26} className="" />
        Generador de Carnet por Carnet
      </h1>
      <p style={{ fontSize: '0.875rem', color: '#000000', margin: '0 0 2rem' }}>
        Ingresa el carnet del estudiante para generar su credencial. Si el carnet no existe, se abrirá un formulario para registrar al estudiante.
      </p>

      {/* Tarjeta de búsqueda */}
      <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
        <label
          htmlFor="carnet-input"
          style={{
            display: 'block',
            fontSize: '0.6875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: 600,
            color: '#000000',
            marginBottom: '0.625rem',
          }}
        >
          Carnet del estudiante
        </label>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
          <input
            id="carnet-input"
            type="text"
            className="input-glass"
            placeholder="Cualquier formato: 12345, EST-2026-0001, ABC/99, etc."
            value={carnetInput}
            onChange={(e) => setCarnetInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            style={{
              fontSize: '1rem',
              padding: '0.875rem 1rem',
              flex: 1,
            }}
            autoFocus
          />
          <button
            className="btn-primary"
            onClick={generar}
            disabled={isLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.875rem 1.5rem',
              minWidth: 120,
              justifyContent: 'center',
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Buscando...</span>
              </>
            ) : (
              <>
                <Search size={16} />
                <span>Generar</span>
              </>
            )}
          </button>
        </div>

        <div style={{ fontSize: '0.75rem', color: '#000000', marginTop: '0.625rem' }}>
          Se acepta cualquier formato de carnet (con o sin barra, con o sin letras, solo números, etc.)
        </div>
      </div>

      {/* Zona de resultado */}
      {isIdle && (
        <div
          className="glass-card"
          style={{
            padding: '3.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#000000',
            textAlign: 'center',
          }}
        >
          <QrCode size={56} style={{ opacity: 0.4, marginBottom: '1rem' }} />
          <div style={{ fontSize: '0.9375rem', color: '#000000', fontWeight: 500 }}>
            Ingresa un carnet para generar la credencial
          </div>
          <div style={{ fontSize: '0.8125rem', color: '#000000', marginTop: '0.375rem' }}>
            Si el carnet no existe, se abrirá un formulario para registrar al estudiante
          </div>
        </div>
      )}

      {isError && state.kind === 'error' && (
        <div
          className="glass-card"
          style={{
            padding: '1.75rem',
            borderColor: 'rgba(220, 53, 69, 0.3)',
            background: 'rgba(220, 53, 69, 0.05)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
            <AlertCircle size={24} className="" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: '#E57373', marginBottom: '0.375rem' }}>
                {state.message}
              </div>
              {state.hint && (
                <div style={{ fontSize: '0.875rem', color: '#000000', lineHeight: 1.5 }}>
                  {state.hint}
                </div>
              )}
            </div>
          </div>
          <button
            className="btn-blue"
            onClick={buscarOtro}
            style={{
              marginTop: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              marginLeft: 'auto',
            }}
          >
            <RotateCcw size={14} />
            Intentar de nuevo
          </button>
        </div>
      )}

      {isSuccess && state.kind === 'success' && (
        <div className="slide-in">
          {/* Credencial generada */}
          <div
            className="glass-card"
            style={{
              padding: '1.75rem',
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '1.25rem',
            }}
          >
            <CredentialCardV2 estudiante={state.estudiante} qrDataUrl={state.qrDataUrl} />
          </div>

          {/* Botones de acción */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 600,
                color: '#000000',
                marginBottom: '0.875rem',
              }}
            >
              Acciones disponibles
            </div>
            <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
              <button
                className="btn-blue"
                onClick={descargarQR}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 180, justifyContent: 'center' }}
              >
                <Download size={16} />
                Descargar QR (PNG)
              </button>
              <button
                className="btn-primary"
                onClick={() => imprimirCredencialV2(state.estudiante, state.qrDataUrl)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 180, justifyContent: 'center' }}
              >
                <Printer size={16} />
                Imprimir Carnet
              </button>
              <button
                className="btn-blue"
                onClick={buscarOtro}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 180, justifyContent: 'center' }}
              >
                <RotateCcw size={16} />
                Buscar Otro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de creación de estudiante */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => !createLoading && cancelarCreacion()}>
          <div
            className="glass-card-strong slide-in"
            style={{ maxWidth: 540, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#000000', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserPlus size={18} className="" />
                Nuevo Estudiante
              </h3>
              <button
                onClick={() => !createLoading && cancelarCreacion()}
                style={{ background: 'none', border: 'none', color: '#000000', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '1.5rem' }}>
              {/* Aviso informativo */}
              <div
                style={{
                  background: 'rgba(0, 157, 213, 0.08)',
                  border: '1px solid rgba(0, 157, 213, 0.3)',
                  borderRadius: 8,
                  padding: '0.75rem 1rem',
                  marginBottom: '1.25rem',
                  color: '#4DBBE5',
                  fontSize: '0.8125rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  El carnet <strong style={{ fontFamily: 'Courier New, monospace' }}>{createForm.carnet}</strong> no está registrado. Completa los datos para crear el estudiante y generar su credencial.
                </span>
              </div>

              {createError && (
                <div
                  style={{
                    background: 'rgba(220, 53, 69, 0.1)',
                    border: '1px solid rgba(220, 53, 69, 0.3)',
                    borderRadius: 8,
                    padding: '0.625rem 0.875rem',
                    marginBottom: '1rem',
                    color: '#E57373',
                    fontSize: '0.8125rem',
                  }}
                >
                  {createError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Carnet (deshabilitado, ya viene del input) */}
                <Field label="Carnet *">
                  <input
                    className="input-glass"
                    value={createForm.carnet}
                    disabled
                    style={{ fontFamily: 'Courier New, monospace', opacity: 0.7 }}
                  />
                  <div style={{ fontSize: '0.6875rem', color: '#000000', marginTop: '0.25rem' }}>
                    No editable
                  </div>
                </Field>

                <Field label="Estado">
                  <select
                    className="input-glass"
                    value={createForm.estado}
                    onChange={(e) => setCreateForm({ ...createForm, estado: e.target.value as any })}
                    disabled={createLoading}
                  >
                    {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>

                <Field label="Nombre *">
                  <input
                    className="input-glass"
                    value={createForm.nombre}
                    onChange={(e) => setCreateForm({ ...createForm, nombre: e.target.value })}
                    disabled={createLoading}
                    placeholder="Ej: Carlos"
                  />
                </Field>

                <Field label="Apellido *">
                  <input
                    className="input-glass"
                    value={createForm.apellido}
                    onChange={(e) => setCreateForm({ ...createForm, apellido: e.target.value })}
                    disabled={createLoading}
                    placeholder="Ej: Mendoza"
                  />
                </Field>

                <Field label="Universidad" full>
                  <input
                    className="input-glass"
                    value={createForm.universidad || ''}
                    onChange={(e) => setCreateForm({ ...createForm, universidad: e.target.value })}
                    disabled={createLoading}
                    placeholder="Universidad Nacional Multidisciplinaria Ricardo Morales Avilés"
                  />
                </Field>

                <Field label="Carrera *" full>
                  <select
                    className="input-glass"
                    value={createForm.carrera}
                    onChange={(e) => setCreateForm({ ...createForm, carrera: e.target.value })}
                    disabled={createLoading}
                  >
                    {CARRERAS_DISPONIBLES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>

                <Field label="Correo *">
                  <input
                    className="input-glass"
                    type="email"
                    value={createForm.correo}
                    onChange={(e) => setCreateForm({ ...createForm, correo: e.target.value })}
                    disabled={createLoading}
                    placeholder="ejemplo@universidad.edu"
                  />
                </Field>

                <Field label="Teléfono">
                  <input
                    className="input-glass"
                    value={createForm.telefono || ''}
                    onChange={(e) => setCreateForm({ ...createForm, telefono: e.target.value })}
                    disabled={createLoading}
                    placeholder="Opcional"
                  />
                </Field>

                {/* Foto del estudiante */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <PhotoUploader
                    value={createForm.foto}
                    onChange={(foto) => setCreateForm({ ...createForm, foto })}
                    disabled={createLoading}
                  />
                </div>

                {/* Color de tarjeta */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <ColorPicker
                    value={createForm.color_tarjeta}
                    onChange={(color_tarjeta) => setCreateForm({ ...createForm, color_tarjeta })}
                    disabled={createLoading}
                  />
                </div>

                {/* Plantilla del carnet */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <TemplatePicker
                    value={createForm.template}
                    onChange={(template) => setCreateForm({ ...createForm, template })}
                    disabled={createLoading}
                  />
                </div>

                {/* Diseño personalizado (solo si template === 'personalizado') */}
                {createForm.template === 'personalizado' && (
                  <>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <CustomTemplateUploader
                        value={createForm.custom_template_image}
                        onChange={(img) => setCreateForm({ ...createForm, custom_template_image: img })}
                        disabled={createLoading}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <QrPositionSelector
                        value={createForm.custom_qr_position}
                        onChange={(pos) => setCreateForm({ ...createForm, custom_qr_position: pos })}
                        disabled={createLoading}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div
              style={{
                padding: '1rem 1.5rem',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.5rem',
              }}
            >
              <button className="btn-blue" onClick={cancelarCreacion} disabled={createLoading}>
                Cancelar
              </button>
              <button className="btn-primary" onClick={crearEstudianteYGenerarQR} disabled={createLoading}>
                {createLoading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Loader2 size={14} className="spin" />
                    Creando...
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={14} />
                    Crear y Generar QR
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div style={{ gridColumn: full ? '1 / -1' : undefined }}>
      <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>
        {label}
      </label>
      {children}
    </div>
  )
}
