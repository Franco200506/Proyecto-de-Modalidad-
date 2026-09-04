// Script para crear 10 estudiantes con asistencias de toda la semana
// Ejecutar con: bun run scripts/crear-estudiantes-prueba.ts
import { db } from '../src/lib/db'
import bcrypt from 'bcryptjs'

const ESTUDIANTES = [
  { carnet: 'EST-2026-0101', nombre: 'María José', apellido: 'Hernández López', carrera: 'Ingeniería de Sistemas', correo: 'maria.hernandez@unah.edu', telefono: '9901-1234', estado: 'activo', color_tarjeta: 'azul', template: 'minimalista' },
  { carnet: 'EST-2026-0102', nombre: 'Roberto Carlos', apellido: 'Martínez Cruz', carrera: 'Ingeniería Civil', correo: 'roberto.martinez@unah.edu', telefono: '9901-5678', estado: 'activo', color_tarjeta: 'verde', template: 'zona-verde' },
  { carnet: 'EST-2026-0103', nombre: 'Andrea Fernanda', apellido: 'Sánchez Rivera', carrera: 'Administración de Empresas', correo: 'andrea.sanchez@unah.edu', telefono: '9901-9012', estado: 'activo', color_tarjeta: 'morado', template: 'clasico' },
  { carnet: 'EST-2026-0104', nombre: 'Diego Alejandro', apellido: 'Vargas Mendoza', carrera: 'Ingeniería de Sistemas', correo: 'diego.vargas@unah.edu', telefono: '9901-3456', estado: 'activo', color_tarjeta: 'azul', template: 'moderno' },
  { carnet: 'EST-2026-0105', nombre: 'Sara Lucía', apellido: 'Castro Bonilla', carrera: 'Arquitectura y Diseño', correo: 'sara.castro@unah.edu', telefono: '9901-7890', estado: 'activo', color_tarjeta: 'naranja', template: 'corporativo' },
  { carnet: 'EST-2026-0106', nombre: 'Luis Fernando', apellido: 'Reyes Morales', carrera: 'Licenciatura en Computación', correo: 'luis.reyes@unah.edu', telefono: '9901-2345', estado: 'activo', color_tarjeta: 'gris', template: 'minimalista' },
  { carnet: 'EST-2026-0107', nombre: 'Claudia Patricia', apellido: 'Ortiz Mejía', carrera: 'Contaduría Pública', correo: 'claudia.ortiz@unah.edu', telefono: '9901-6789', estado: 'activo', color_tarjeta: 'rosa', template: 'zona-verde' },
  { carnet: 'EST-2026-0108', nombre: 'Javier Antonio', apellido: 'Flores Ramos', carrera: 'Ingeniería de Sistemas', correo: 'javier.flores@unah.edu', telefono: '9901-0123', estado: 'activo', color_tarjeta: 'turquesa', template: 'clasico' },
  { carnet: 'EST-2026-0109', nombre: 'Mónica Gabriela', apellido: 'Pineda Soto', carrera: 'Derecho', correo: 'monica.pineda@unah.edu', telefono: '9901-4567', estado: 'suspendido', color_tarjeta: 'rojo', template: 'moderno' },
  { carnet: 'EST-2026-0110', nombre: 'Carlos Eduardo', apellido: 'Núñez Vega', carrera: 'Ingeniería Industrial', correo: 'carlos.nunez@unah.edu', telefono: '9901-8901', estado: 'activo', color_tarjeta: 'azul', template: 'corporativo' },
]

async function main() {
  console.log('🎓 Creando 10 estudiantes de prueba...\n')

  // Crear estudiantes
  const creados = []
  for (const est of ESTUDIANTES) {
    try {
      const existente = await db.estudiante.findUnique({ where: { carnet: est.carnet } })
      if (existente) {
        console.log(`  ⏭️  ${est.carnet} ya existe, omitiendo...`)
        creados.push(existente)
        continue
      }
      const nuevo = await db.estudiante.create({
        data: {
          ...est,
          universidad: 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés',
          qr_generado: true,
        },
      })
      creados.push(nuevo)
      console.log(`  ✅ ${est.carnet} - ${est.nombre} ${est.apellido} [${est.estado}]`)
    } catch (err) {
      console.error(`  ❌ Error con ${est.carnet}:`, err)
    }
  }

  console.log(`\n📅 Generando asistencias de toda la semana...\n`)

  const ahora = new Date()
  let totalRegistros = 0

  // Generar asistencias para los últimos 5 días laborables (Lun-Vie)
  for (let offsetDias = 5; offsetDias >= 0; offsetDias--) {
    const dia = new Date(ahora)
    dia.setDate(ahora.getDate() - offsetDias)
    const diaSemana = dia.getDay()

    // Saltar sábados (6) y domingos (0)
    if (diaSemana === 0 || diaSemana === 6) continue

    const fechaStr = dia.toLocaleDateString('es-ES', { weekday: 'long', day: '2-digit', month: '2-digit' })

    for (const est of creados) {
      // Saltar suspendidos e inactivos
      if (est.estado !== 'activo') continue

      // 85% de probabilidad de que asistió
      const asistio = Math.random() < 0.85
      if (!asistio) continue

      // Hora de entrada: 80% puntual (06:50-07:10), 20% tardía (07:20-08:30)
      const esTardia = Math.random() < 0.20
      let horaEntrada, minEntrada
      if (esTardia) {
        horaEntrada = 7 + Math.floor(Math.random() * 1) // 7
        minEntrada = 20 + Math.floor(Math.random() * 70) // 20-89 -> 20-59
        if (minEntrada >= 60) { horaEntrada = 8; minEntrada -= 60 }
      } else {
        horaEntrada = 6 + Math.floor(Math.random() * 1) // 6 o 7
        minEntrada = 50 + Math.floor(Math.random() * 20) // 50-69
        if (minEntrada >= 60) { horaEntrada = 7; minEntrada -= 60 }
      }

      const fechaEntrada = new Date(dia)
      fechaEntrada.setHours(horaEntrada, minEntrada, Math.floor(Math.random() * 60), 0)

      // Crear entrada
      await db.asistencia.create({
        data: {
          id_estudiante: est.id!,
          carnet: est.carnet,
          fecha_hora: fechaEntrada,
          tipo: 'entrada',
          metodo: Math.random() < 0.8 ? 'qr' : 'manual',
          estado: 'exitoso',
          puntualidad: esTardia ? 'tardia' : 'puntual',
        },
      })
      totalRegistros++

      // 70% de probabilidad de que también registró salida
      if (Math.random() < 0.70) {
        const horaSalida = 12 + Math.floor(Math.random() * 2) // 12-13
        const minSalida = Math.floor(Math.random() * 60)
        const fechaSalida = new Date(dia)
        fechaSalida.setHours(horaSalida, minSalida, Math.floor(Math.random() * 60), 0)

        await db.asistencia.create({
          data: {
            id_estudiante: est.id!,
            carnet: est.carnet,
            fecha_hora: fechaSalida,
            tipo: 'salida',
            metodo: Math.random() < 0.8 ? 'qr' : 'manual',
            estado: 'exitoso',
            puntualidad: 'puntual',
          },
        })
        totalRegistros++
      }
    }
  }

  // Hoy: asegurar que algunos estudiantes ya registraron entrada
  const hoy = new Date(ahora)
  hoy.setHours(0, 0, 0, 0)
  const esHoyLaborable = ahora.getDay() !== 0 && ahora.getDay() !== 6

  if (esHoyLaborable && ahora.getHours() >= 7) {
    console.log('📅 Hoy: registrando entradas adicionales...\n')
    const estudiantesActivos = creados.filter(e => e.estado === 'activo')

    // Los primeros 6 estudiantes activos ya tienen entrada hoy (del bucle anterior)
    // Asegurar que al menos 5-6 tienen entrada hoy
    let entradasHoy = 0
    for (const est of estudiantesActivos) {
      if (entradasHoy >= 6) break

      const yaTiene = await db.asistencia.findFirst({
        where: {
          id_estudiante: est.id,
          tipo: 'entrada',
          estado: 'exitoso',
          fecha_hora: { gte: hoy, lte: new Date(ahora.getTime() + 86400000) },
        },
      })

      if (!yaTiene && Math.random() < 0.6) {
        const hora = 6 + Math.floor(Math.random() * 2)
        const min = Math.floor(Math.random() * 60)
        const fechaEntrada = new Date(ahora)
        fechaEntrada.setHours(hora, min, 0, 0)
        if (fechaEntrada > ahora) continue

        const esTardia = (hora > 7) || (hora === 7 && min > 15)
        await db.asistencia.create({
          data: {
            id_estudiante: est.id!,
            carnet: est.carnet,
            fecha_hora: fechaEntrada,
            tipo: 'entrada',
            metodo: 'qr',
            estado: 'exitoso',
            puntualidad: esTardia ? 'tardia' : 'puntual',
          },
        })
        totalRegistros++
        entradasHoy++
      }
    }
  }

  console.log(`\n${'='.repeat(60)}`)
  console.log('📋 RESUMEN DE DATOS CREADOS')
  console.log('='.repeat(60))
  console.log(`   Estudiantes creados: ${creados.length}`)
  console.log(`   Registros de asistencia: ${totalRegistros}`)
  console.log(`   - Puntuales: ~80%`)
  console.log(`   - Tardías: ~20%`)
  console.log(`   - Entradas y salidas distribuidas en 5+ días laborables`)
  console.log('='.repeat(60))
  console.log('\n💡 Credenciales de acceso:')
  console.log('   Admin:   admin / adminpassword')
  console.log('   Guardia: jose.cordonero / 12345')
  console.log('\n🎓 Estudiantes de prueba (carnets):')
  for (const est of ESTUDIANTES) {
    console.log(`   ${est.carnet} - ${est.nombre} ${est.apellido} [${est.estado}]`)
  }
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
