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

export interface Estudiante {
  id?: number
  carnet: string
  nombre: string
  apellido: string
  carrera: string
  correo: string
  telefono?: string | null
  estado: EstadoEstudiante
  qr_generado?: boolean
  fecha_registro?: string
}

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
