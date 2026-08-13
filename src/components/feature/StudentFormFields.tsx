'use client'
/**
 * Componentes reutilizables para el formulario de estudiantes:
 * - PhotoUploader: carga de foto con preview
 * - ColorPicker: selector de color de tarjeta
 */
import { useRef, useState } from 'react'
import type { ColorTarjeta, TemplateCarnet, QrPosition } from '@/lib/types'
import { COLORES_TARJETA, TEMPLATES_CARNET, QR_POSITIONS } from '@/lib/types'
import { Upload, X, User, Image as ImageIcon } from 'lucide-react'

interface PhotoUploaderProps {
  value: string | null | undefined
  onChange: (foto: string | null) => void
  disabled?: boolean
}

export function PhotoUploader({ value, onChange, disabled }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      setError('El archivo debe ser una imagen')
      return
    }

    // Validar tamaño (máx 2MB para no saturar SQLite)
    if (file.size > 2 * 1024 * 1024) {
      setError('La imagen no debe superar 2MB')
      return
    }

    // Redimensionar a 200x200 para optimizar almacenamiento
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const size = 200
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          setError('Error procesando imagen')
          return
        }
        // Recorte cuadrado desde el centro
        const minDim = Math.min(img.width, img.height)
        const sx = (img.width - minDim) / 2
        const sy = (img.height - minDim) / 2
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
        onChange(dataUrl)
      }
      img.onerror = () => setError('Error cargando imagen')
      img.src = ev.target?.result as string
    }
    reader.onerror = () => setError('Error leyendo archivo')
    reader.readAsDataURL(file)
  }

  function removePhoto() {
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <label style={{
        display: 'block', fontSize: '0.8125rem', color: '#000000',
        marginBottom: '0.375rem', fontWeight: 500,
      }}>
        Foto del estudiante
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
        {/* Preview */}
        <div
          style={{
            width: 72, height: 72, borderRadius: 8,
            overflow: 'hidden', flexShrink: 0,
            background: value ? 'transparent' : 'rgba(255, 255, 255, 0.9)',
            border: '2px dashed rgba(255, 255, 255, 0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}
        >
          {value ? (
            <img src={value} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <User size={28} style={{ color: '#000000' }} />
          )}
        </div>

        {/* Controles */}
        <div style={{ flex: 1 }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            disabled={disabled}
            style={{ display: 'none' }}
            id="photo-upload"
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn-blue"
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.375rem',
                fontSize: '0.8125rem', padding: '0.5rem 0.875rem',
              }}
            >
              <Upload size={14} />
              {value ? 'Cambiar' : 'Subir foto'}
            </button>
            {value && (
              <button
                type="button"
                className="btn-blue"
                onClick={removePhoto}
                disabled={disabled}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.375rem',
                  fontSize: '0.8125rem', padding: '0.5rem 0.875rem',
                  color: '#E57373',
                }}
              >
                <X size={14} />
                Quitar
              </button>
            )}
          </div>
          {error && (
            <div style={{ fontSize: '0.75rem', color: '#E57373', marginTop: '0.375rem' }}>
              {error}
            </div>
          )}
          <div style={{ fontSize: '0.6875rem', color: '#000000', marginTop: '0.375rem' }}>
            JPG, PNG o WebP. Máx 2MB. Se recorta a cuadrado 200x200.
          </div>
        </div>
      </div>
    </div>
  )
}

interface ColorPickerProps {
  value: ColorTarjeta | undefined
  onChange: (color: ColorTarjeta) => void
  disabled?: boolean
}

export function ColorPicker({ value, onChange, disabled }: ColorPickerProps) {
  const current = value || 'azul'
  return (
    <div>
      <label style={{
        display: 'block', fontSize: '0.8125rem', color: '#000000',
        marginBottom: '0.375rem', fontWeight: 500,
      }}>
        Color de la tarjeta
      </label>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {COLORES_TARJETA.map((color) => {
          const isSelected = current === color.value
          return (
            <button
              key={color.value}
              type="button"
              onClick={() => onChange(color.value)}
              disabled={disabled}
              title={color.label}
              style={{
                width: 40, height: 40, borderRadius: 8,
                background: `linear-gradient(135deg, ${color.from}, ${color.to})`,
                border: isSelected ? '2px solid #4DBBE5' : '2px solid transparent',
                cursor: disabled ? 'not-allowed' : 'pointer',
                position: 'relative',
                boxShadow: isSelected ? '0 0 0 2px rgba(96, 165, 250, 0.3)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {isSelected && (
                <span style={{
                  position: 'absolute', top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: 'white', fontSize: 14, fontWeight: 700,
                  textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                }}>
                  ✓
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div style={{ fontSize: '0.6875rem', color: '#000000', marginTop: '0.375rem' }}>
        Color seleccionado: <strong style={{ color: '#000000' }}>
          {COLORES_TARJETA.find((c) => c.value === current)?.label}
        </strong>
      </div>
    </div>
  )
}

interface TemplatePickerProps {
  value: TemplateCarnet | undefined
  onChange: (template: TemplateCarnet) => void
  disabled?: boolean
}

export function TemplatePicker({ value, onChange, disabled }: TemplatePickerProps) {
  const current = value || 'minimalista'
  const previews: Record<TemplateCarnet, { bg: string; accent: string; label: string }> = {
    'minimalista':   { bg: '#FFFFFF', accent: '#5AB24B', label: 'Blanco' },
    'zona-verde':    { bg: '#5AB24B', accent: '#FFFFFF', label: 'Verde' },
    'clasico':       { bg: '#009DD5', accent: '#FFFFFF', label: 'Azul' },
    'moderno':       { bg: '#007BA8', accent: '#4DBBE5', label: 'Oscuro' },
    'corporativo':   { bg: '#3F8A33', accent: '#FFFFFF', label: 'Split' },
    'personalizado': { bg: '#F0F2F4', accent: '#5AB24B', label: 'Subir' },
  }

  return (
    <div>
      <label style={{
        display: 'block', fontSize: '0.8125rem', color: '#000000',
        marginBottom: '0.375rem', fontWeight: 500,
      }}>
        Plantilla del Carnet
      </label>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {TEMPLATES_CARNET.map((tmpl) => {
          const isSelected = current === tmpl.value
          const preview = previews[tmpl.value]
          return (
            <button
              key={tmpl.value}
              type="button"
              onClick={() => onChange(tmpl.value)}
              disabled={disabled}
              title={tmpl.description}
              style={{
                flex: '1 1 100px',
                minWidth: 100,
                padding: '0.625rem 0.5rem',
                borderRadius: 8,
                border: isSelected ? '2px solid #009DD5' : '1px solid #D0D3D6',
                background: isSelected ? 'rgba(0, 157, 213, 0.08)' : '#FFFFFF',
                cursor: disabled ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.375rem',
                transition: 'all 0.2s',
              }}
            >
              {/* Mini preview */}
              <div style={{
                width: '100%', height: 36, borderRadius: 4,
                background: preview.bg,
                border: '1px solid #D0D3D6',
                position: 'relative', overflow: 'hidden',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: preview.accent,
                }} />
                {tmpl.value === 'zona-verde' && (
                  <div style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '40%', height: '60%',
                    background: '#5AB24B',
                    borderBottomRightRadius: 8,
                  }} />
                )}
                {tmpl.value === 'clasico' && (
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0,
                    height: 10, background: '#009DD5',
                  }} />
                )}
                {tmpl.value === 'corporativo' && (
                  <div style={{
                    position: 'absolute', top: 0, left: 0, bottom: 0,
                    width: '35%', background: '#5AB24B',
                  }} />
                )}
              </div>
              <span style={{
                fontSize: '0.6875rem', fontWeight: isSelected ? 700 : 500,
                color: isSelected ? '#009DD5' : '#000000',
              }}>
                {tmpl.label}
              </span>
            </button>
          )
        })}
      </div>
      <div style={{ fontSize: '0.6875rem', color: '#000000', marginTop: '0.375rem' }}>
        {TEMPLATES_CARNET.find((t) => t.value === current)?.description}
      </div>
    </div>
  )
}

/* ============================================================
   CustomTemplateUploader — Subir diseño propio de carnet
   ============================================================ */
interface CustomTemplateUploaderProps {
  value: string | null | undefined
  onChange: (image: string | null) => void
  disabled?: boolean
}

export function CustomTemplateUploader({ value, onChange, disabled }: CustomTemplateUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')

    if (!file.type.startsWith('image/')) {
      setError('El archivo debe ser una imagen')
      return
    }

    if (file.size > 3 * 1024 * 1024) {
      setError('La imagen no debe superar 3MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => {
      // Redimensionar a 540x340 manteniendo proporción (recorte desde centro)
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const targetW = 540
        const targetH = 340
        canvas.width = targetW
        canvas.height = targetH
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          setError('Error procesando imagen')
          return
        }
        // Recorte desde el centro para llenar 540x340
        const scale = Math.max(targetW / img.width, targetH / img.height)
        const scaledW = img.width * scale
        const scaledH = img.height * scale
        const sx = (scaledW - targetW) / 2 / scale
        const sy = (scaledH - targetH) / 2 / scale
        ctx.drawImage(img, sx, sy, targetW / scale, targetH / scale, 0, 0, targetW, targetH)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
        onChange(dataUrl)
      }
      img.onerror = () => setError('Error cargando imagen')
      img.src = ev.target?.result as string
    }
    reader.onerror = () => setError('Error leyendo archivo')
    reader.readAsDataURL(file)
  }

  function removeImage() {
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div style={{
      background: '#F5F7FA',
      border: '1px solid #D0D3D6',
      borderRadius: 8,
      padding: '1rem',
    }}>
      <label style={{
        display: 'block', fontSize: '0.8125rem', color: '#000000',
        marginBottom: '0.5rem', fontWeight: 600,
      }}>
        Sube tu diseño de carnet
      </label>

      {value ? (
        <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
          {/* Preview */}
          <div style={{
            width: 162, height: 102, borderRadius: 6,
            overflow: 'hidden', flexShrink: 0,
            border: '1px solid #D0D3D6',
            position: 'relative',
          }}>
            <img src={value} alt="Preview diseño" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {/* Indicador de posición QR */}
            <div style={{
              position: 'absolute', bottom: 4, right: 4,
              width: 24, height: 24, borderRadius: 3,
              background: 'rgba(255,255,255,0.8)',
              border: '1px solid #5AB24B',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 8, fontWeight: 700, color: '#5AB24B',
            }}>
              QR
            </div>
          </div>
          {/* Controles */}
          <div style={{ flex: 1 }}>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              disabled={disabled}
              style={{ display: 'none' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <button
                type="button"
                className="btn-blue"
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
                style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem' }}
              >
                <Upload size={14} /> Cambiar diseño
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={removeImage}
                disabled={disabled}
                style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', padding: '0.5rem 0.875rem', color: '#DC3545' }}
              >
                <X size={14} /> Quitar
              </button>
            </div>
            <div style={{ fontSize: '0.6875rem', color: '#000000', lineHeight: 1.5 }}>
              ✅ Tu diseño se usa como fondo del carnet<br />
              ✅ El sistema agrega automáticamente el código QR<br />
              ✅ Selecciona la posición del QR abajo
            </div>
          </div>
        </div>
      ) : (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            disabled={disabled}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            style={{
              width: '100%',
              padding: '1.5rem',
              border: '2px dashed #5AB24B',
              borderRadius: 8,
              background: '#FFFFFF',
              cursor: disabled ? 'not-allowed' : 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#000000',
            }}
          >
            <ImageIcon size={32} style={{ color: '#5AB24B' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Haz clic para subir tu diseño</span>
            <span style={{ fontSize: '0.6875rem', color: '#000000' }}>
              JPG, PNG o WebP. Máx 3MB. Se redimensiona a 540×340px.
            </span>
          </button>
        </div>
      )}

      {error && (
        <div style={{ fontSize: '0.75rem', color: '#DC3545', marginTop: '0.5rem' }}>
          {error}
        </div>
      )}
    </div>
  )
}

/* ============================================================
   QrPositionSelector — Selector de posición del QR
   ============================================================ */
interface QrPositionSelectorProps {
  value: QrPosition | undefined
  onChange: (pos: QrPosition) => void
  disabled?: boolean
}

export function QrPositionSelector({ value, onChange, disabled }: QrPositionSelectorProps) {
  const current = value || 'bottom-right'

  const positionStyles: Record<QrPosition, React.CSSProperties> = {
    'top-left': { top: 4, left: 4 },
    'top-right': { top: 4, right: 4 },
    'bottom-left': { bottom: 4, left: 4 },
    'bottom-right': { bottom: 4, right: 4 },
    'center': { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
  }

  return (
    <div>
      <label style={{
        display: 'block', fontSize: '0.8125rem', color: '#000000',
        marginBottom: '0.375rem', fontWeight: 500,
      }}>
        Posición del código QR
      </label>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Selector visual */}
        <div style={{
          width: 80, height: 50, borderRadius: 4,
          background: '#F0F2F4', border: '1px solid #D0D3D6',
          position: 'relative', flexShrink: 0,
        }}>
          {(Object.keys(positionStyles) as QrPosition[]).map((pos) => (
            <div
              key={pos}
              onClick={() => !disabled && onChange(pos)}
              style={{
                position: 'absolute',
                width: 12, height: 12, borderRadius: 2,
                background: current === pos ? '#5AB24B' : '#D0D3D6',
                border: current === pos ? '1px solid #3F8A33' : '1px solid transparent',
                cursor: disabled ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                ...positionStyles[pos],
              }}
            />
          ))}
        </div>
        {/* Selector dropdown */}
        <select
          className="input-glass"
          value={current}
          onChange={(e) => onChange(e.target.value as QrPosition)}
          disabled={disabled}
          style={{ width: 'auto', minWidth: 180, fontSize: '0.8125rem' }}
        >
          {QR_POSITIONS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>
      <div style={{ fontSize: '0.6875rem', color: '#000000', marginTop: '0.375rem' }}>
        El QR se colocará en: <strong>{QR_POSITIONS.find((p) => p.value === current)?.label}</strong>
      </div>
    </div>
  )
}

// ============================================================
// PinField — Configuración del PIN de acceso del estudiante
// El admin establece este PIN al crear/editar al estudiante.
// El estudiante lo usa junto con su carnet para acceder al portal móvil.
// ============================================================
interface PinFieldProps {
  value: string
  onChange: (pin: string) => void
  disabled?: boolean
  pinHabilitado?: boolean  // true si el estudiante ya tiene un PIN configurado en BD
}

export function PinField({ value, onChange, disabled, pinHabilitado }: PinFieldProps) {
  const [mostrar, setMostrar] = useState(false)

  function generarAleatorio() {
    // Generar PIN aleatorio de 4 dígitos
    const pin = Math.floor(1000 + Math.random() * 9000).toString()
    onChange(pin)
  }

  return (
    <div style={{
      background: 'rgba(90, 178, 75, 0.05)',
      border: '1px solid rgba(90, 178, 75, 0.2)',
      borderRadius: 10,
      padding: '1rem',
    }}>
      <label style={{
        display: 'block', fontSize: '0.8125rem', color: '#000000',
        marginBottom: '0.5rem', fontWeight: 600,
        display: 'flex', alignItems: 'center', gap: '0.5rem',
      }}>
        🔐 PIN de acceso al portal móvil
      </label>
      <div style={{ fontSize: '0.75rem', color: '#706F6F', marginBottom: '0.75rem', lineHeight: 1.5 }}>
        El estudiante usará este PIN junto con su carnet para acceder a su carnet digital desde el móvil.
        Déjalo vacío para deshabilitar el acceso del estudiante.
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <input
            type={mostrar ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="4-6 dígitos"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            disabled={disabled}
            style={{
              width: '100%',
              padding: '0.625rem 0.875rem',
              fontSize: '1.125rem',
              fontFamily: 'Courier New, monospace',
              letterSpacing: '0.3em',
              background: '#FFFFFF',
              border: '1.5px solid #D0D3D6',
              borderRadius: 8,
              outline: 'none',
              transition: 'border-color 0.2s',
              color: '#000000',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#5AB24B')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#D0D3D6')}
          />
        </div>
        <button
          type="button"
          onClick={() => setMostrar(!mostrar)}
          disabled={disabled}
          style={{
            padding: '0.625rem 0.875rem',
            background: '#F0F2F4', color: '#000000',
            border: '1.5px solid #D0D3D6',
            borderRadius: 8, fontWeight: 600, fontSize: '0.75rem',
            cursor: disabled ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {mostrar ? 'Ocultar' : 'Ver'}
        </button>
        <button
          type="button"
          onClick={generarAleatorio}
          disabled={disabled}
          style={{
            padding: '0.625rem 0.875rem',
            background: '#FFFFFF', color: '#5AB24B',
            border: '1.5px solid #5AB24B',
            borderRadius: 8, fontWeight: 600, fontSize: '0.75rem',
            cursor: disabled ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
          }}
          title="Generar PIN aleatorio de 4 dígitos"
        >
          🎲 Generar
        </button>
      </div>

      {pinHabilitado && !value && (
        <div style={{
          marginTop: '0.5rem',
          fontSize: '0.6875rem',
          color: '#8B6B1F',
          background: 'rgba(245, 166, 35, 0.1)',
          padding: '0.375rem 0.625rem',
          borderRadius: 6,
          display: 'flex', alignItems: 'center', gap: '0.375rem',
        }}>
          ⚠ Este estudiante ya tiene un PIN configurado. Si guardas sin ingresar uno nuevo, se mantendrá el actual. Para deshabilitar el acceso, ingresa cualquier PIN y luego bórralo.
        </div>
      )}

      {value && value.length < 4 && (
        <div style={{
          marginTop: '0.5rem',
          fontSize: '0.6875rem',
          color: '#B02A37',
        }}>
          El PIN debe tener al menos 4 dígitos.
        </div>
      )}

      {value && value.length >= 4 && (
        <div style={{
          marginTop: '0.5rem',
          fontSize: '0.6875rem',
          color: '#3F8A33',
          display: 'flex', alignItems: 'center', gap: '0.375rem',
        }}>
          ✓ PIN válido ({value.length} dígito{value.length > 1 ? 's' : ''})
        </div>
      )}
    </div>
  )
}
