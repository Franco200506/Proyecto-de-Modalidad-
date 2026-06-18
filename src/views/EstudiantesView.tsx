'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante } from '@/lib/types'
import { CARRERAS_DISPONIBLES } from '@/lib/types'
import { useNav } from '@/lib/nav'
import {
  Plus, Search, QrCode, Pencil, Trash2, X, RefreshCw, Mail, Phone, Download, Printer,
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

  // QR preview modal
  const [showQR, setShowQR] = useState(false)
  const [qrEstudiante, setQrEstudiante] = useState<Estudiante | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')

  function blankForm(): Estudiante {
    return {
      carnet: '', nombre: '', apellido: '', carrera: CARRERAS_DISPONIBLES[0],
      correo: '', telefono: '', estado: 'activo',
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
    setFormError('')
    setShowForm(true)
  }

  function openEdit(e: Estudiante) {
    setEditing(e)
    setForm({ ...e })
    setFormError('')
    setShowForm(true)
  }

  async function checkCarnetUnique(carnet: string): Promise<boolean> {
    if (editing) return true // can't change carnet when editing
    if (!/^EST-\d{4}-\d{4}$/.test(carnet)) return false
    try {
      const existing = await apiFetch<Estudiante>(`/api/estudiantes/carnet/${carnet}`)
      return !existing
    } catch {
      // 404 means unique
      return true
    }
  }

  async function saveForm() {
    setFormError('')
    if (!form.carnet || !form.nombre || !form.apellido || !form.carrera || !form.correo) {
      setFormError('Faltan campos requeridos (carnet, nombre, apellido, carrera, correo)')
      return
    }
    if (!/^EST-\d{4}-\d{4}$/.test(form.carnet)) {
      setFormError('Formato de carnet inválido. Debe ser EST-YYYY-NNNN')
      return
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.correo)) {
      setFormError('Correo electrónico inválido')
      return
    }
    setFormLoading(true)
    try {
      if (!editing) {
        // Check uniqueness client-side first
        const unique = await checkCarnetUnique(form.carnet)
        if (!unique) {
          setFormError(`Ya existe un estudiante con carnet ${form.carnet}`)
          setFormLoading(false)
          return
        }
        await apiFetch('/api/estudiantes', {
          method: 'POST',
          body: JSON.stringify(form),
        })
      } else {
        const { id: _id, fecha_registro: _fr, carnet: _c, ...updateData } = form
        await apiFetch(`/api/estudiantes/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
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

  function imprimirCredencial() {
    if (!qrDataUrl || !qrEstudiante) return
    const w = window.open('', '_blank', 'width=600,height=800')
    if (!w) return
    const e = qrEstudiante
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Credencial ${e.carnet}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', -apple-system, sans-serif; }
          body { padding: 40px; background: #f1f5f9; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
          .credential {
            width: 350px; border-radius: 16px; overflow: hidden;
            background: linear-gradient(135deg, #1e3a8a, #0f172a);
            color: white; box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          }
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
        </style>
      </head>
      <body>
        <div class="credential">
          <div class="credential-header">
            <h2>CREDENCIAL ESTUDIANTIL</h2>
            <p>Universidad de Control</p>
          </div>
          <div class="credential-body">
            <div class="qr-container"><img src="${qrDataUrl}" alt="QR" /></div>
            <div class="student-name">${e.nombre} ${e.apellido}</div>
            <div class="student-carrera">${e.carrera}</div>
            <div class="student-carnet">${e.carnet}</div>
            <span class="student-estado">${e.estado}</span>
          </div>
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
      </html>
    `)
    w.document.close()
  }

  return (
    <div style={{ padding: '1.5rem' }} className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
            👥 Gestión de Estudiantes
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', margin: '0.25rem 0 0' }}>
            Administra los estudiantes registrados en el sistema
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-secondary" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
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
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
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
        <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#f87171' }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            <RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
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
                      <div style={{ fontWeight: 500, color: '#f8fafc' }}>{e.apellido}, {e.nombre}</div>
                    </td>
                    <td>{e.carrera}</td>
                    <td>
                      <div style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#94a3b8' }}>
                        <Mail size={12} /> {e.correo}
                      </div>
                      {e.telefono && (
                        <div style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#64748b' }}>
                          <Phone size={12} /> {e.telefono}
                        </div>
                      )}
                    </td>
                    <td><span className={`badge badge-${e.estado}`}>{e.estado}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'flex-end' }}>
                        <button className="btn-secondary" style={{ padding: '0.375rem 0.5rem' }} onClick={() => verQR(e)} title="Ver QR">
                          <QrCode size={16} />
                        </button>
                        <button className="btn-secondary" style={{ padding: '0.375rem 0.5rem' }} onClick={() => openEdit(e)} title="Editar">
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

      {/* Form Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => !formLoading && setShowForm(false)}>
          <div className="glass-card-strong slide-in" style={{ maxWidth: 540, width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#f8fafc' }}>
                {editing ? '✏️ Editar Estudiante' : '➕ Nuevo Estudiante'}
              </h3>
              <button onClick={() => !formLoading && setShowForm(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              {formError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 8, padding: '0.625rem 0.875rem', marginBottom: '1rem', color: '#f87171', fontSize: '0.8125rem' }}>
                  {formError}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Field label="Carnet *">
                  <input
                    className="input-glass"
                    value={form.carnet}
                    onChange={(e) => setForm({ ...form, carnet: e.target.value.toUpperCase() })}
                    placeholder="EST-2026-0001"
                    disabled={!!editing || formLoading}
                    style={{ fontFamily: 'Courier New, monospace' }}
                  />
                  <div style={{ fontSize: '0.6875rem', color: '#64748b', marginTop: '0.25rem' }}>Formato: EST-YYYY-NNNN</div>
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
                <Field label="Correo *">
                  <input className="input-glass" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} disabled={formLoading} />
                </Field>
                <Field label="Teléfono">
                  <input className="input-glass" value={form.telefono || ''} onChange={(e) => setForm({ ...form, telefono: e.target.value })} disabled={formLoading} />
                </Field>
              </div>
            </div>
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn-secondary" onClick={() => setShowForm(false)} disabled={formLoading}>Cancelar</button>
              <button className="btn-primary" onClick={saveForm} disabled={formLoading}>
                {formLoading ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Preview Modal */}
      {showQR && qrEstudiante && (
        <div className="modal-backdrop" onClick={() => setShowQR(false)}>
          <div className="glass-card-strong slide-in" style={{ maxWidth: 420, width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#f8fafc' }}>🖼️ Código QR del Estudiante</h3>
              <button onClick={() => setShowQR(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <CredentialCard estudiante={qrEstudiante} qrDataUrl={qrDataUrl} />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn-secondary" onClick={descargarQR} disabled={!qrDataUrl} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
                  <Download size={16} /> Descargar QR
                </button>
                <button className="btn-primary" onClick={imprimirCredencial} disabled={!qrDataUrl} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
                  <Printer size={16} /> Imprimir Carnet
                </button>
              </div>
              <button
                className="btn-secondary"
                onClick={() => { setView('admin-generador-qr', { carnet: qrEstudiante.carnet }) }}
                style={{ width: '100%', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}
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
      <label style={{ display: 'block', fontSize: '0.8125rem', color: '#cbd5e1', marginBottom: '0.375rem', fontWeight: 500 }}>{label}</label>
      {children}
    </div>
  )
}

export function CredentialCard({ estudiante, qrDataUrl }: { estudiante: Estudiante; qrDataUrl: string }) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #1e3a8a, #0f172a)',
        borderRadius: 16,
        overflow: 'hidden',
        color: 'white',
        boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
      }}
    >
      <div style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ fontSize: '0.75rem', letterSpacing: '0.15em', fontWeight: 700 }}>CREDENCIAL ESTUDIANTIL</div>
        <div style={{ fontSize: '0.6875rem', color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>Universidad de Control</div>
      </div>
      <div style={{ padding: '1.25rem', textAlign: 'center' }}>
        <div
          style={{
            background: 'white',
            padding: '0.5rem',
            borderRadius: 12,
            display: 'inline-block',
            marginBottom: '0.75rem',
            width: 120,
            height: 120,
          }}
        >
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="QR" style={{ width: '100%', height: '100%', display: 'block' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
              <RefreshCw size={20} className="spin" />
            </div>
          )}
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>
          {estudiante.nombre} {estudiante.apellido}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', marginBottom: 6 }}>{estudiante.carrera}</div>
        <div style={{ fontSize: '0.8125rem', fontFamily: 'Courier New, monospace', color: '#60a5fa', marginBottom: 6 }}>{estudiante.carnet}</div>
        <span className={`badge badge-${estudiante.estado}`}>{estudiante.estado}</span>
      </div>
    </div>
  )
}
