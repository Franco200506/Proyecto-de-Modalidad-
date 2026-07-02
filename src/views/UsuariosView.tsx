'use client'
/**
 * UsuariosView — Gestión de guardias y trabajadores (CRUD + exportación Word/Excel)
 * Solo accesible para admin.
 */
import { useEffect, useState, useCallback } from 'react'
import { apiFetch, getToken } from '@/lib/api-client'
import {
  Users, Plus, Pencil, Trash2, X, RefreshCw, Download, FileText, Loader2,
  ShieldCheck, UserCheck, UserX, User,
} from 'lucide-react'

const AZUL = '#009DD5'
const VERDE = '#5AB24B'
const GRIS = '#706F6F'

interface UsuarioItem {
  id: number
  username: string
  nombre_completo: string
  rol: string
  estado: string
  created_at: string
}

interface UsuarioForm {
  username: string
  password: string
  nombre_completo: string
  rol: string
  estado: string
}

function blankForm(): UsuarioForm {
  return { username: '', password: '', nombre_completo: '', rol: 'guardia', estado: 'activo' }
}

export function UsuariosView() {
  const [usuarios, setUsuarios] = useState<UsuarioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterRol, setFilterRol] = useState('todos')

  // Modal
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<UsuarioItem | null>(null)
  const [form, setForm] = useState<UsuarioForm>(blankForm())
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  // Export
  const [exportingWord, setExportingWord] = useState(false)
  const [exportingXLSX, setExportingXLSX] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<UsuarioItem[]>('/api/usuarios')
      setUsuarios(data)
    } catch (err: any) {
      setError(err?.error || 'Error cargando usuarios')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = usuarios.filter(u => {
    const q = search.trim().toLowerCase()
    if (q && !u.username.toLowerCase().includes(q) && !u.nombre_completo.toLowerCase().includes(q)) return false
    if (filterRol !== 'todos' && u.rol !== filterRol) return false
    return true
  })

  const stats = {
    total: usuarios.length,
    guardias: usuarios.filter(u => u.rol === 'guardia').length,
    admins: usuarios.filter(u => u.rol === 'admin').length,
    activos: usuarios.filter(u => u.estado === 'activo').length,
  }

  function openCreate() {
    setEditing(null)
    setForm(blankForm())
    setFormError('')
    setShowForm(true)
  }

  function openEdit(u: UsuarioItem) {
    setEditing(u)
    setForm({ username: u.username, password: '', nombre_completo: u.nombre_completo, rol: u.rol, estado: u.estado })
    setFormError('')
    setShowForm(true)
  }

  async function saveForm() {
    setFormError('')
    if (!form.username || !form.nombre_completo || !form.rol) {
      setFormError('Faltan campos requeridos')
      return
    }
    if (!editing && !form.password) {
      setFormError('La contraseña es requerida para usuarios nuevos')
      return
    }
    setFormLoading(true)
    try {
      const body: any = {
        username: form.username,
        nombre_completo: form.nombre_completo,
        rol: form.rol,
        estado: form.estado,
      }
      if (form.password) body.password = form.password

      if (editing) {
        await apiFetch(`/api/usuarios/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      } else {
        await apiFetch('/api/usuarios', { method: 'POST', body: JSON.stringify(body) })
      }
      setShowForm(false)
      await load()
    } catch (err: any) {
      setFormError(err?.error || 'Error guardando usuario')
    } finally {
      setFormLoading(false)
    }
  }

  async function eliminar(u: UsuarioItem) {
    if (!confirm(`¿Eliminar al usuario "${u.nombre_completo}" (${u.username})?`)) return
    try {
      await apiFetch(`/api/usuarios/${u.id}`, { method: 'DELETE' })
      await load()
    } catch (err: any) {
      alert(err?.error || 'Error eliminando usuario')
    }
  }

  async function exportWord() {
    setExportingWord(true)
    try {
      const token = getToken()
      const res = await fetch('/api/reportes/guardias-word', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) throw new Error('Error')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Reporte_Guardias_${new Date().toISOString().slice(0, 10)}.docx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      alert('Error al generar el reporte Word')
    } finally {
      setExportingWord(false)
    }
  }

  async function exportXLSX() {
    setExportingXLSX(true)
    try {
      const token = getToken()
      const res = await fetch('/api/reportes/guardias-xlsx', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) throw new Error('Error')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Reporte_Guardias_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      alert('Error al generar el reporte Excel')
    } finally {
      setExportingXLSX(false)
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  return (
    <div style={{ padding: '2rem' }} className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#000000', margin: 0, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Users size={28} style={{ color: AZUL }} />
            Gestión de Guardias y Trabajadores
          </h1>
          <p style={{ fontSize: '0.875rem', color: GRIS, margin: '0.375rem 0 0' }}>
            Administra los usuarios del sistema — crear, editar, eliminar y generar reportes
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn-blue" onClick={exportWord} disabled={exportingWord} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
            {exportingWord ? <><Loader2 size={14} className="spin" /> Generando...</> : <><FileText size={14} /> Word</>}
          </button>
          <button className="btn-blue" onClick={exportXLSX} disabled={exportingXLSX} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
            {exportingXLSX ? <><Loader2 size={14} className="spin" /> Generando...</> : <><Download size={14} /> Excel</>}
          </button>
          <button className="btn-blue" onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Actualizar
          </button>
          <button className="btn-primary" onClick={openCreate} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Plus size={16} /> Nuevo Usuario
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard icon={<Users size={20} />} label="Total Usuarios" value={stats.total} color={AZUL} />
        <StatCard icon={<ShieldCheck size={20} />} label="Guardias" value={stats.guardias} color={VERDE} />
        <StatCard icon={<UserCheck size={20} />} label="Administradores" value={stats.admins} color={AZUL} />
        <StatCard icon={<UserX size={20} />} label="Activos" value={stats.activos} color={GRIS} />
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <input className="input-glass" placeholder="Buscar por usuario o nombre..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: '1 1 240px', maxWidth: 400 }} />
        <select className="input-glass" value={filterRol} onChange={e => setFilterRol(e.target.value)} style={{ width: 'auto', minWidth: 150 }}>
          <option value="todos">Todos los roles</option>
          <option value="guardia">Guardias</option>
          <option value="admin">Administradores</option>
        </select>
      </div>

      {error && <div className="glass-card" style={{ padding: '1rem', marginBottom: '1rem', color: '#DC3545' }}>{error}</div>}

      {/* Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}><RefreshCw size={24} className="spin" style={{ margin: '0 auto' }} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: GRIS, fontSize: '0.875rem' }}>No se encontraron usuarios</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead><tr><th>Usuario</th><th>Nombre Completo</th><th>Rol</th><th>Estado</th><th>Fecha Creación</th><th style={{ textAlign: 'right' }}>Acciones</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td><span className="badge badge-carnet">{u.username}</span></td>
                    <td style={{ fontWeight: 500, color: '#000000' }}>{u.nombre_completo}</td>
                    <td><span className={`badge badge-${u.rol === 'admin' ? 'admin' : 'guardia'}`}>{u.rol}</span></td>
                    <td><span className={`badge badge-${u.estado === 'activo' ? 'activo' : 'inactivo'}`}>{u.estado}</span></td>
                    <td style={{ fontSize: '0.8125rem', color: GRIS }}>{formatDate(u.created_at)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'flex-end' }}>
                        <button className="btn-blue" style={{ padding: '0.375rem 0.5rem' }} onClick={() => openEdit(u)} title="Editar"><Pencil size={16} /></button>
                        <button className="btn-danger" style={{ padding: '0.375rem 0.5rem' }} onClick={() => eliminar(u)} title="Eliminar"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => !formLoading && setShowForm(false)}>
          <div className="glass-card-strong slide-in" style={{ maxWidth: 480, width: '100%' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #D0D3D6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#000000' }}>{editing ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
              <button onClick={() => !formLoading && setShowForm(false)} style={{ background: 'none', border: 'none', color: GRIS, cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              {formError && <div style={{ background: 'rgba(220,53,69,0.1)', border: '1px solid #DC3545', borderRadius: 8, padding: '0.625rem 0.875rem', marginBottom: '1rem', color: '#B02A37', fontSize: '0.8125rem' }}>{formError}</div>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>Usuario *</label>
                  <input className="input-glass" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} disabled={formLoading} placeholder="ej: jose.cordonero" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>Nombre Completo *</label>
                  <input className="input-glass" value={form.nombre_completo} onChange={e => setForm({ ...form, nombre_completo: e.target.value })} disabled={formLoading} placeholder="ej: José Manolo Cordonero Flores" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>Rol *</label>
                    <select className="input-glass" value={form.rol} onChange={e => setForm({ ...form, rol: e.target.value })} disabled={formLoading}>
                      <option value="guardia">Guardia</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>Estado</label>
                    <select className="input-glass" value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })} disabled={formLoading}>
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: '#000000', marginBottom: '0.375rem', fontWeight: 500 }}>Contraseña {editing ? '(dejar vacío para mantener)' : '*'}</label>
                  <input className="input-glass" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} disabled={formLoading} placeholder={editing ? '••••••' : 'Ingrese contraseña'} />
                </div>
              </div>
            </div>
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #D0D3D6', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn-blue" onClick={() => setShowForm(false)} disabled={formLoading}>Cancelar</button>
              <button className="btn-primary" onClick={saveForm} disabled={formLoading}>{formLoading ? 'Guardando...' : 'Guardar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}15`, border: `1px solid ${color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>{icon}</div>
      <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#000000', lineHeight: 1 }}>{value}</div><div style={{ fontSize: '0.6875rem', color: GRIS, marginTop: '0.25rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div></div>
    </div>
  )
}
