CREATE DATABASE IF NOT EXISTS control_asistencia;
USE control_asistencia;

-- Tabla usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nombre_completo VARCHAR(100) NOT NULL,
  rol ENUM('admin', 'guardia') NOT NULL,
  estado ENUM('activo', 'inactivo') DEFAULT 'activo',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla estudiantes
CREATE TABLE IF NOT EXISTS estudiantes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  carnet VARCHAR(20) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  carrera VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NOT NULL,
  telefono VARCHAR(20),
  estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  qr_generado BOOLEAN DEFAULT FALSE
);

-- Tabla asistencias
CREATE TABLE IF NOT EXISTS asistencias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  id_estudiante INT NOT NULL,
  carnet VARCHAR(20) NOT NULL,
  fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  tipo ENUM('entrada', 'salida') NOT NULL,
  metodo ENUM('qr', 'manual') DEFAULT 'qr',
  estado ENUM('exitoso', 'fallido') DEFAULT 'exitoso',
  FOREIGN KEY (id_estudiante) REFERENCES estudiantes(id) ON DELETE CASCADE
);

-- Tabla configuracion
CREATE TABLE IF NOT EXISTS configuracion (
  id INT PRIMARY KEY AUTO_INCREMENT,
  clave VARCHAR(50) UNIQUE NOT NULL,
  valor TEXT,
  descripcion VARCHAR(255)
);
