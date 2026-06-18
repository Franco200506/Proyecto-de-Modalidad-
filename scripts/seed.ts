// Seed script - replicates backend/seed.js from the Angular project
// Usage: bun run scripts/seed.ts
import { db } from '../src/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  console.log('🌱 Limpiando base de datos...')
  await db.asistencia.deleteMany()
  await db.estudiante.deleteMany()
  await db.usuario.deleteMany()

  console.log('👤 Creando usuarios...')
  const adminPassword = await bcrypt.hash('adminpassword', 10)
  const guardiaPassword = await bcrypt.hash('guardiapassword', 10)

  const admin = await db.usuario.create({
    data: {
      username: 'admin',
      password: adminPassword,
      nombre_completo: 'Administrador General',
      rol: 'admin',
      estado: 'activo',
    },
  })

  const guardia = await db.usuario.create({
    data: {
      username: 'guardia',
      password: guardiaPassword,
      nombre_completo: 'Guardia de Seguridad',
      rol: 'guardia',
      estado: 'activo',
    },
  })

  console.log(`✅ Admin creado: ${admin.username} (admin / adminpassword)`)
  console.log(`✅ Guardia creado: ${guardia.username} (guardia / guardiapassword)`)

  console.log('🎓 Creando estudiantes...')
  const estudiantesData = [
    { carnet: 'EST-2026-0001', nombre: 'Carlos', apellido: 'Mendoza', carrera: 'Ingeniería de Sistemas', correo: 'carlos.mendoza@universidad.edu', telefono: '7890-1234', estado: 'activo' },
    { carnet: 'EST-2026-0002', nombre: 'Valeria', apellido: 'Gómez', carrera: 'Licenciatura en Computación', correo: 'valeria.gomez@universidad.edu', telefono: '7654-3210', estado: 'activo' },
    { carnet: 'EST-2026-0003', nombre: 'Alejandro', apellido: 'Ruiz', carrera: 'Ingeniería de Sistemas', correo: 'alejandro.ruiz@universidad.edu', telefono: '6012-3456', estado: 'activo' },
    { carnet: 'EST-2026-0004', nombre: 'Gabriela', apellido: 'Castillo', carrera: 'Arquitectura y Diseño', correo: 'gabriela.castillo@universidad.edu', telefono: '6123-4567', estado: 'activo' },
    { carnet: 'EST-2026-0005', nombre: 'Fernando', apellido: 'Morales', carrera: 'Ingeniería de Sistemas', correo: 'fernando.morales@universidad.edu', telefono: '6234-5678', estado: 'suspendido' },
    { carnet: 'EST-2026-0006', nombre: 'Sofía', apellido: 'Herrera', carrera: 'Administración de Empresas', correo: 'sofia.herrera@universidad.edu', telefono: '6345-6789', estado: 'inactivo' },
  ]

  const estudiantes = []
  for (const e of estudiantesData) {
    const est = await db.estudiante.create({
      data: { ...e, qr_generado: true },
    })
    estudiantes.push(est)
    console.log(`  ✓ ${est.carnet} - ${est.nombre} ${est.apellido} [${est.estado}]`)
  }

  console.log('📅 Creando asistencias históricas...')
  const now = new Date()
  const records = []

  function atTime(date: Date, h: number, m: number) {
    const d = new Date(date)
    d.setHours(h, m, 0, 0)
    return d
  }

  function isWeekend(d: Date) {
    const day = d.getDay()
    return day === 0 || day === 6
  }

  // Iterate offsets 4,3,2,1 days back, skip weekends
  for (let offset = 4; offset >= 1; offset--) {
    const day = new Date(now)
    day.setDate(now.getDate() - offset)
    if (isWeekend(day)) continue

    // Carlos: entrada + salida
    records.push({ id_estudiante: estudiantes[0].id, carnet: estudiantes[0].carnet, fecha_hora: atTime(day, 7, 30), tipo: 'entrada', metodo: 'qr', estado: 'exitoso' })
    records.push({ id_estudiante: estudiantes[0].id, carnet: estudiantes[0].carnet, fecha_hora: atTime(day, 12, 10), tipo: 'salida', metodo: 'qr', estado: 'exitoso' })
    // Valeria: entrada
    records.push({ id_estudiante: estudiantes[1].id, carnet: estudiantes[1].carnet, fecha_hora: atTime(day, 8, 0), tipo: 'entrada', metodo: 'qr', estado: 'exitoso' })
  }

  // Today: Carlos entrada @ 08:00, Valeria entrada @ 08:15
  records.push({ id_estudiante: estudiantes[0].id, carnet: estudiantes[0].carnet, fecha_hora: atTime(now, 8, 0), tipo: 'entrada', metodo: 'qr', estado: 'exitoso' })
  records.push({ id_estudiante: estudiantes[1].id, carnet: estudiantes[1].carnet, fecha_hora: atTime(now, 8, 15), tipo: 'entrada', metodo: 'qr', estado: 'exitoso' })

  for (const r of records) {
    await db.asistencia.create({ data: r })
  }
  console.log(`  ✓ ${records.length} asistencias creadas`)

  console.log('\n🎉 Seed completado!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('Credenciales de prueba:')
  console.log('  👤 Admin:   admin / adminpassword')
  console.log('  👤 Guardia: guardia / guardiapassword')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
