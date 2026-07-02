'use client'
/**
 * Componentes reutilizables para el formulario de estudiantes:
 * - PhotoUploader: carga de foto con preview
 * - ColorPicker: selector de color de tarjeta
 */
import { useRef, useState } from 'react'
import type { ColorTarjeta, TemplateCarnet } from '@/lib/types'
import { COLORES_TARJETA, TEMPLATES_CARNET } from '@/lib/types'
import { Upload, X, User } from 'lucide-react'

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
    'minimalista':  { bg: '#FFFFFF', accent: '#5AB24B', label: 'Blanco' },
    'zona-verde':   { bg: '#5AB24B', accent: '#FFFFFF', label: 'Verde' },
    'clasico':      { bg: '#009DD5', accent: '#FFFFFF', label: 'Azul' },
    'moderno':      { bg: '#007BA8', accent: '#4DBBE5', label: 'Oscuro' },
    'corporativo':  { bg: '#3F8A33', accent: '#FFFFFF', label: 'Split' },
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
