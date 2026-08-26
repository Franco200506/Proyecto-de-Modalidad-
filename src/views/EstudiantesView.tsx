'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante } from '@/lib/types'
import { CARRERAS_DISPONIBLES } from '@/lib/types'
import { useNav } from '@/lib/nav'
import { CredentialCardV2WithQR as CredentialCardV2, imprimirCredencialV2 } from '@/components/feature/CredentialCardV2'
import { PhotoUploader, ColorPicker, TemplatePicker, CustomTemplateUploader, QrPositionSelector, PinField } from '@/components/feature/StudentFormFields'
import {
  Plus, Search, QrCode, Pencil, Trash2, X, RefreshCw, Mail, Phone, Download, Printer, Users,
} from 'lucide-react'

const ESTADOS = ['activo', 'inactivo', 'suspendido'] as const

export function EstudiantesView() {
  const { setView } = useNav()
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [search, setSearch] = useState('')
  const [filterCarrera, setFilterCarrera] = useState('todas')
  const [filterEstado, setFilterEstado] = useState('todos')

  // Create/Edit modal
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Estudiante | null>(null)
  const [form, setForm] = useState<Estudiante>(blankForm())
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)
  const [pinTemporal, setPinTemporal] = useState('')  // PIN ingresado en el formulario (no se guarda en form directamente)

  // QR preview modal
  const [showQR, setShowQR] = useState(false)
  const [qrEstudiante, setQrEstudiante] = useState<Estudiante | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')

  function blankForm(): Estudiante {
    return {
      carnet: '', nombre: '', apellido: '', carrera: CARRERAS_DISPONIBLES[0],
      universidad: 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés',
      correo: '', telefono: '', foto: null, color_tarjeta: 'azul',
      template: 'minimalista', custom_template_image: null, custom_qr_position: 'bottom-right',
      estado: 'activo',
    }
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<Estudiante[]>('/api/estudiantes')
      setEstudiantes(data)
    } catch (err: any) {
      setError(err?.error || 'Error cargando estudiantes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Filtered list
  const filtered = estudiantes.filter((e) => {
    const q = search.trim().toLowerCase()
    if (q) {
      const hay =
        e.carnet.toLowerCase().includes(q) ||
        e.nombre.toLowerCase().includes(q) ||
        e.apellido.toLowerCase().includes(q) ||
        e.carrera.toLowerCase().includes(q)
      if (!hay) return false
    }
    if (filterCarrera !== 'todas' && e.carrera !== filterCarrera) return false
    if (filterEstado !== 'todos' && e.estado !== filterEstado) return false
    return true
  })

  function openCreate() {
    setEditing(null)
    setForm(blankForm())
    setPinTemporal('')  // limpiar PIN al crear nuevo
    setFormError('')
    setShowForm(true)
  }

  function openEdit(e: Estudiante) {
    setEditing(e)
    setForm({ ...e })
    setPinTemporal('')  // no mostrar el PIN existente; el admin debe ingresar uno nuevo para cambiarlo
    setFormError('')
    setShowForm(true)
  }

  async function checkCarnetUnique(carnet: string): Promise<boolean> {
    if (editing) return true
    if (!carnet.trim()) return false
    try {
      const existing = await apiFetch<Estudiante>(`/api/estudiantes?carnet=${encodeURIComponent(carnet)}`)
      return !existing
    } catch {
      return true
    }
  }

  async function saveForm() {
    setFormError('')
    if (!form.carnet || !form.nombre || !form.apellido || !form.carrera || !form.correo) {
      setFormError('Faltan campos requeridos (carnet, nombre, apellido, carrera, correo)')
      return
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.correo)) {
      setFormError('Correo electrónico inválido')
      return
    }
    // Validar PIN si el admin ingresó algo
    if (pinTemporal && pinTemporal.length < 4) {
      setFormError('El PIN debe tener al menos 4 dígitos (o déjalo vacío para mantener el actual)')
      return
    }
    setFormLoading(true)
    try {
      let estudianteId: number
      if (!editing) {
        const unique = await checkCarnetUnique(form.carnet)
        if (!unique) {
          setFormError(`Ya existe un estudiante con carnet ${form.carnet}`)
          setFormLoading(false)
          return
        }
        const created = await apiFetch<Estudiante>('/api/estudiantes', {
          method: 'POST',
          body: JSON.stringify(form),
        })
        estudianteId = created.id!
      } else {
        const { id: _id, fecha_registro: _fr, carnet: _c, ...updateData } = form
        await apiFetch(`/api/estudiantes/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
        estudianteId = editing.id!
      }

      // Si el admin ingresó un PIN, guardarlo vía endpoint dedicado
      if (pinTemporal && pinTemporal.length >= 4) {
        try {
          await apiFetch(`/api/estudiantes/${estudianteId}/pin`, {
            method: 'PUT',
            body: JSON.stringify({ pin: pinTemporal }),
          })
        } catch (pinErr: any) {
          // No fallar todo el guardado si solo el PIN falló, pero avisar
          console.error('Error guardando PIN:', pinErr)
          setFormError(`Estudiante guardado pero hubo un error al configurar el PIN: ${pinErr?.error || 'Error desconocido'}. Intenta editar el estudiante y reconfigurar el PIN.`)
          setFormLoading(false)
          return
        }
      }

      setShowForm(false)
      await load()
    } catch (err: any) {
      setFormError(err?.error || 'Error guardando estudiante')
    } finally {
      setFormLoading(false)
    }
  }

  async function eliminar(e: Estudiante) {
    if (!confirm(`¿Eliminar al estudiante ${e.nombre} ${e.apellido} (${e.carnet})? Se borrarán también sus asistencias.`)) return
    try {
      await apiFetch(`/api/estudiantes/${e.id}`, { method: 'DELETE' })
      await load()
    } catch (err: any) {
      alert(err?.error || 'Error eliminando estudiante')
    }
  }

  async function verQR(e: Estudiante) {
    setShowQR(true)
    setQrEstudiante(e)
    setQrDataUrl('')
    try {
      const res = await apiFetch<{ qrDataUrl: string }>('/api/qr/generar', {
        method: 'POST',
        body: JSON.stringify({ carnet: e.carnet }),
      })
      setQrDataUrl(res.qrDataUrl)
    } catch (err: any) {
      alert(err?.error || 'Error generando QR')
    }
  }

  function descargarQR() {
    if (!qrDataUrl || !qrEstudiante) return
    const a = document.createElement('a')
    a.href = qrDataUrl
    a.download = `QR_${qrEstudiante.carnet}.png`
    a.click()
  }

  return (
    <div style={{ padding: '2rem' }} className="fade-in">
      {/* Header limpio sin emojis */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#000000', margin: 0, display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
            <Users size={26} className="" />
            Gestión de Estudiantes
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#000000', margin: '0.375rem 0 0' }}>
            Administra los estudiantes registrados en el sistema
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-blue" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Actualizar
          </button>
          <button className="btn-primary" onClick={openCreate} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Plus size={16} /> Nuevo Estudiante
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 400 }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#000000' }} />
          <input
            className="input-glass"
            placeholder="Buscar por carnet, nombre o carrera..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>
        <select className="input-glass" style={{ width: 'auto', minWidth: 200 }} value={filterCarrera} onChange={(e) => setFilterCarrera(e.target.value)}>
          <option value="todas">Todas las carreras</option>
          {CARRERAS_DISPONIBLES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input-glass" style={{ width: 'auto', minWidth: 140 }} value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)}>
          <option value="todos">Todos los estados</option>
          {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#E57373' }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#000000' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: '#000000', fontSize: '0.875rem' }}>
            No se encontraron estudiantes
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Estudiante</th>
                  <th>Carrera</th>
                  <th>Contacto</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td><span className="badge badge-carnet">{e.carnet}</span></td>
                    <td>
                      <div style={{ fontWeight: 500, color: '#000000' }}>{e.apellido}, {e.nombre}</div>
                    </td>
                    <td style={{ color: '#000000' }}>{e.carrera}</td>
                    <td>
                      <div style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#000000' }}>
                        <Mail size={12} /> {e.correo}
                      </div>
                      {e.telefono && (
                        <div style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#000000' }}>
                          <Phone size={12} /> {e.telefono}
                        </div>
                      )}
                    </td>
                    <td><span className={`badge badge-${e.estado}`}>{e.estado}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'flex-end' }}>
                        <button className="btn-blue" style={{ padding: '0.375rem 0.5rem' }} onClick={() => verQR(e)} title="Ver QR">
                          <QrCode size={16} />
                        </button>
                        <button className="btn-blue" style={{ padding: '0.375rem 0.5rem' }} onClick={() => openEdit(e)} title="Editar">
                          <Pencil size={16} />
                        </button>
                        <button className="btn-danger" style={{ padding: '0.375rem 0.5rem' }} onClick={() => eliminar(e)} title="Eliminar">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal - sin emojis */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => !formLoading && setShowForm(false)}>
          <div className="glass-card-strong slide-in" style={{ maxWidth: 540, width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#000000', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {editing ? <><Pencil size={18} className="" /> Editar Estudiante</> : <><Plus size={18} className="" /> Nuevo Estudiante</>}
              </h3>
              <button onClick={() => !formLoading && setShowForm(false)} style={{ background: 'none', border: 'none', color: '#000000', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              {formError && (
                <div style={{ background: 'rgba(220, 53, 69, 0.1)', border: '1px solid rgba(220, 53, 69, 0.3)', borderRadius: 8, padding: '0.625rem 0.875rem', marginBottom: '1rem', color: '#E57373', fontSize: '0.8125rem' }}>
                  {formError}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Field label="Carnet *">
                  <input
                    className="input-glass"
                    value={form.carnet}
                    onChange={(e) => setForm({ ...form, carnet: e.target.value.toUpperCase() })}
                    placeholder="Ingrese el carnet"
                    disabled={!!editing || formLoading}
                    style={{ fontFamily: 'Courier New, monospace' }}
                  />
                  <div style={{ fontSize: '0.6875rem', color: '#000000', marginTop: '0.25rem' }}>Cualquier formato es válido</div>
                </Field>
                <Field label="Estado">
                  <select className="input-glass" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value as any })} disabled={formLoading}>
                    {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="Nombre *">
                  <input className="input-glass" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} disabled={formLoading} />
                </Field>
                <Field label="Apellido *">
                  <input className="input-glass" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} disabled={formLoading} />
                </Field>
                <Field label="Carrera *" full>
                  <select className="input-glass" value={form.carrera} onChange={(e) => setForm({ ...form, carrera: e.target.value })} disabled={formLoading}>
                    {CARRERAS_DISPONIBLES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Universidad" full>
                  <input className="input-glass" value={form.universidad || ''} onChange={(e) => setForm({ ...form, universidad: e.target.value })} disabled={formLoading} placeholder="Universidad Nacional Multidisciplinaria Ricardo Morales Avilés" />
                </Field>
                <Field label="Correo *">
                  <input className="input-glass" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} disabled={formLoading} />
                </Field>
                <Field label="Teléfono">
                  <input className="input-glass" value={form.telefono || ''} onChange={(e) => setForm({ ...form, telefono: e.target.value })} disabled={formLoading} />
                </Field>

                {/* Foto del estudiante */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <PhotoUploader
                    value={form.foto}
                    onChange={(foto) => setForm({ ...form, foto })}
                    disabled={formLoading}
                  />
                </div>

                {/* Color de tarjeta */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <ColorPicker
                    value={form.color_tarjeta}
                    onChange={(color_tarjeta) => setForm({ ...form, color_tarjeta })}
                    disabled={formLoading}
                  />
                </div>

                {/* Plantilla del carnet */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <TemplatePicker
                    value={form.template}
                    onChange={(template) => setForm({ ...form, template })}
                    disabled={formLoading}
                  />
                </div>

                {/* Diseño personalizado (solo si template === 'personalizado') */}
                {form.template === 'personalizado' && (
                  <>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <CustomTemplateUploader
                        value={form.custom_template_image}
                        onChange={(img) => setForm({ ...form, custom_template_image: img })}
                        disabled={formLoading}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <QrPositionSelector
                        value={form.custom_qr_position}
                        onChange={(pos) => setForm({ ...form, custom_qr_position: pos })}
                        disabled={formLoading}
                      />
                    </div>
                  </>
                )}

                {/* PIN de acceso al portal móvil del estudiante */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <PinField
                    value={pinTemporal}
                    onChange={setPinTemporal}
                    disabled={formLoading}
                    pinHabilitado={!!editing?.pin_habilitado}
                  />
                </div>
              </div>
            </div>
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn-blue" onClick={() => setShowForm(false)} disabled={formLoading}>Cancelar</button>
              <button className="btn-primary" onClick={saveForm} disabled={formLoading}>
                {formLoading ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Preview Modal con CredentialCardV2 */}
      {showQR && qrEstudiante && (
        <div className="modal-backdrop" onClick={() => setShowQR(false)}>
          <div
            className="glass-card-strong slide-in"
            style={{
              maxWidth: 600,
              width: 'calc(100% - 2rem)',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              background: 'inherit',
              zIndex: 2,
            }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#000000', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <QrCode size={18} />
                Credencial del Estudiante
              </h3>
              <button onClick={() => setShowQR(false)} style={{ background: 'none', border: 'none', color: '#000000', cursor: 'pointer', flexShrink: 0 }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '100%', maxWidth: 320, overflow: 'hidden' }}>
                <CredentialCardV2 estudiante={qrEstudiante} qrDataUrl={qrDataUrl} />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.25rem', width: '100%' }}>
                <button className="btn-blue" onClick={descargarQR} disabled={!qrDataUrl} style={{ flex: '1 1 140px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
                  <Download size={16} /> Descargar QR
                </button>
                <button className="btn-primary" onClick={() => imprimirCredencialV2(qrEstudiante, qrDataUrl)} disabled={!qrDataUrl} style={{ flex: '1 1 140px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
                  <Printer size={16} /> Imprimir
                </button>
              </div>
              <button
                className="btn-blue"
                onClick={() => { setView('admin-generador-qr', { carnet: qrEstudiante.carnet }) }}
                style={{ width: '100%', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}
              >
                <QrCode size={16} /> Abrir Generador QR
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
      <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>{label}</label>
      {children}
    </div>
  )
}
