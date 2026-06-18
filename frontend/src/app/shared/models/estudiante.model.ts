export interface Estudiante {
  id?: number;
  carnet: string; // Clave única para QR - Ej: EST-2026-0001
  nombre: string;
  apellido: string;
  carrera: string;
  correo: string;
  telefono?: string;
  estado: 'activo' | 'inactivo' | 'suspendido';
  fecha_registro?: Date;
  qr_generado?: boolean;
}

export interface Asistencia {
  id?: number;
  id_estudiante: number;
  carnet: string;
  fecha_hora: Date;
  tipo: 'entrada' | 'salida';
  metodo: 'qr' | 'manual';
  estado: 'exitoso' | 'fallido';
  Estudiante?: {
    nombre: string;
    apellido: string;
    carrera: string;
  };
}

export interface Usuario {
  id?: number;
  username: string;
  password?: string;
  nombre_completo: string;
  rol: 'admin' | 'guardia';
  estado: 'activo' | 'inactivo';
}
