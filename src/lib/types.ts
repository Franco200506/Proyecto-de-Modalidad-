// Shared TypeScript types matching the original Angular models
export type Rol = 'admin' | 'guardia'
export type EstadoUsuario = 'activo' | 'inactivo'

export interface Usuario {
  id?: number
  username: string
  password?: string
  nombre_completo: string
  rol: Rol
  estado: EstadoUsuario
  created_at?: string
}

export type EstadoEstudiante = 'activo' | 'inactivo' | 'suspendido'
export type ColorTarjeta = 'azul' | 'verde' | 'morado' | 'rojo' | 'naranja' | 'gris' | 'rosa' | 'turquesa'

export interface Estudiante {
  id?: number
  carnet: string
  nombre: string
  apellido: string
  carrera: string
  universidad?: string
  correo: string
  telefono?: string | null
  foto?: string | null  // base64 data URL
  color_tarjeta?: ColorTarjeta
  estado: EstadoEstudiante
  qr_generado?: boolean
  fecha_registro?: string
}

export const COLORES_TARJETA: { value: ColorTarjeta; label: string; from: string; to: string; chip: string }[] = [
  { value: 'azul',      label: 'Azul',      from: '#1e3a8a', to: '#0f172a', chip: '#d4af37' },
  { value: 'verde',     label: 'Verde',     from: '#064e3b', to: '#022c22', chip: '#d4af37' },
  { value: 'morado',    label: 'Morado',    from: '#4c1d95', to: '#1e1b4b', chip: '#fbbf24' },
  { value: 'rojo',      label: 'Rojo',      from: '#7f1d1d', to: '#450a0a', chip: '#fbbf24' },
  { value: 'naranja',   label: 'Naranja',   from: '#7c2d12', to: '#431407', chip: '#fde68a' },
  { value: 'gris',      label: 'Gris',      from: '#374151', to: '#111827', chip: '#9ca3af' },
  { value: 'rosa',      label: 'Rosa',      from: '#831843', to: '#500724', chip: '#fbcfe8' },
  { value: 'turquesa',  label: 'Turquesa',  from: '#134e4a', to: '#042f2e', chip: '#5eead4' },
]

export type TipoAsistencia = 'entrada' | 'salida'
export type MetodoAsistencia = 'qr' | 'manual'
export type EstadoAsistencia = 'exitoso' | 'fallido'

export interface Asistencia {
  id?: number
  id_estudiante: number
  carnet: string
  fecha_hora: string
  tipo: TipoAsistencia
  metodo: MetodoAsistencia
  estado: EstadoAsistencia
  Estudiante?: {
    nombre: string
    apellido: string
    carrera: string
  }
}

export interface DashboardStats {
  totalEstudiantes: number
  presentesHoy: number
  ausentesHoy: number
  porcentajeAsistencia: number
  distribucionCarreras: { carrera: string; cantidad: number }[]
  asistenciaSemanal: { dia: string; cantidad: number }[]
  ultimosRegistros: {
    id: number
    carnet: string
    tipo: string
    fecha_hora: string
    nombre_completo: string
    carrera: string
  }[]
}

export interface ReportePorcentajeItem {
  id: number
  carnet: string
  nombre: string
  apellido: string
  nombre_completo: string
  carrera: string
  estado: string
  asistencias: number
  totalDiasClase: number
  porcentaje: number
}

export interface LoginResponse {
  token: string
  usuario: {
    id: number
    username: string
    nombre_completo: string
    rol: Rol
  }
}

export const CARRERAS_DISPONIBLES = [
  'Ingeniería de Sistemas',
  'Licenciatura en Computación',
  'Arquitectura y Diseño',
  'Administración de Empresas',
  'Ingeniería Civil',
  'Ingeniería Industrial',
  'Contaduría Pública',
  'Derecho',
]
