// Shared TypeScript types matching the original Angular models
export type Rol = 'admin' | 'guardia' | 'estudiante'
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
export type TemplateCarnet = 'minimalista' | 'zona-verde' | 'clasico' | 'moderno' | 'corporativo' | 'personalizado'
export type QrPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'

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
  template?: TemplateCarnet
  custom_template_image?: string | null  // base64 data URL del diseño personalizado
  custom_qr_position?: QrPosition
  pin?: string | null  // hash bcrypt del PIN (no se retorna al frontend)
  pin_habilitado?: boolean  // campo calculado, true si tiene PIN configurado
  estado: EstadoEstudiante
  qr_generado?: boolean
  fecha_registro?: string
}

export const TEMPLATES_CARNET: { value: TemplateCarnet; label: string; description: string }[] = [
  { value: 'minimalista', label: 'Minimalista', description: 'Fondo blanco, diseño limpio y simple' },
  { value: 'zona-verde', label: 'Zona Verde', description: 'Zona verde con foto circular, estilo universitario' },
  { value: 'clasico', label: 'Clásico', description: 'Banda superior azul, diseño tradicional' },
  { value: 'moderno', label: 'Moderno', description: 'Fondo oscuro con acentos verde y azul' },
  { value: 'corporativo', label: 'Corporativo', description: 'Diseño dividido azul/verde corporativo' },
  { value: 'personalizado', label: 'Diseño Propio', description: 'Sube tu propia imagen de diseño y el sistema le agrega el QR' },
]

export const QR_POSITIONS: { value: QrPosition; label: string }[] = [
  { value: 'top-left', label: 'Superior Izquierda' },
  { value: 'top-right', label: 'Superior Derecha' },
  { value: 'bottom-left', label: 'Inferior Izquierda' },
  { value: 'bottom-right', label: 'Inferior Derecha' },
  { value: 'center', label: 'Centro' },
]

export const COLORES_TARJETA: { value: ColorTarjeta; label: string; from: string; to: string; chip: string }[] = [
  // Paleta corporativa de la universidad
  { value: 'azul',      label: 'Azul Corporativo',   from: '#009DD5', to: '#007BA8', chip: '#FFD700' },
  { value: 'verde',     label: 'Verde Corporativo',  from: '#5AB24B', to: '#3F8A33', chip: '#FFD700' },
  { value: 'gris',      label: 'Gris Corporativo',   from: '#706F6F', to: '#4A4949', chip: '#E0E2E5' },
  // Variantes derivadas de la paleta corporativa
  { value: 'morado',    label: 'Morado',             from: '#6B5B95', to: '#3D3260', chip: '#FFD700' },
  { value: 'rojo',      label: 'Rojo',               from: '#C0392B', to: '#7D1F18', chip: '#FFD700' },
  { value: 'naranja',   label: 'Naranja',            from: '#E67E22', to: '#A05216', chip: '#FFD700' },
  { value: 'rosa',      label: 'Rosa',               from: '#D1789B', to: '#8E4A6B', chip: '#FFD700' },
  { value: 'turquesa',  label: 'Turquesa',           from: '#1ABC9C', to: '#0E7361', chip: '#FFD700' },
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
  puntualidad?: 'puntual' | 'tardia'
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
  // Listas para KPIs interactivos
  listaEstudiantes: { id: number; carnet: string; nombre: string; apellido: string; carrera: string; estado: string }[]
  listaPresentes: { id: number; carnet: string; nombre: string; apellido: string; carrera: string }[]
  listaAusentes: { id: number; carnet: string; nombre: string; apellido: string; carrera: string }[]
  tasaPorCarrera: { carrera: string; total: number; presentes: number; porcentaje: number }[]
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
