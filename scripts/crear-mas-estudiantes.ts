// Script para crear 30 estudiantes adicionales con asistencias masivas
// de los últimos 30 días laborables. Ejecutar con: bun run scripts/crear-mas-estudiantes.ts
import { db } from '../src/lib/db'

const CARRERAS = [
  'Ingeniería de Sistemas',
  'Ingeniería Civil',
  'Ingeniería Industrial',
  'Licenciatura en Computación',
  'Administración de Empresas',
  'Arquitectura y Diseño',
  'Contaduría Pública',
  'Derecho',
]

const COLORES = ['azul', 'verde', 'morado', 'rojo', 'naranja', 'gris', 'rosa', 'turquesa']
const TEMPLATES = ['minimalista', 'zona-verde', 'clasico', 'moderno', 'corporativo']
const NOMBRES_H = ['José', 'Carlos', 'Luis', 'Juan', 'Oscar', 'Ricardo', 'Manuel', 'Fernando', 'Jorge', 'Héctor', 'Rigoberto', 'Edwin', 'Walter', 'Mario', 'Sergio', 'Byron', 'Allan', 'Randall', 'Kenneth', 'David', 'Pablo', 'Andrés', 'Felipe', 'Gabriel', 'Iván', 'Kevin', 'Marcos', 'René', 'Santos', 'Víctor']
const NOMBRES_M = ['Ana', 'Lucía', 'Sofía', 'Carmen', 'Rosa', 'Patricia', 'María', 'Elena', 'Julia', 'Paula', 'Roxana', 'Gloria', 'Marta', 'Silvia', 'Nancy', 'Yolanda', 'Diana', 'Carla', 'Verónica', 'Liliana', 'Mildred', 'Xiomara', 'Jackeline', 'Fanny', 'Doris', 'Mirna', 'Yaqueline', 'Lesly', 'Gabriela', 'Melissa']
const APELLIDOS = ['López', 'García', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Cruz', 'Reyes', 'Morales', 'Ortiz', 'Gutiérrez', 'Mendoza', 'Castro', 'Ruiz', 'Vargas', 'Jiménez', 'Moreno', 'Hernández', 'Rojas', 'Aguilar', 'Castillo', 'Valencia', 'Mejía', 'Cordero', 'Bonilla', 'Pineda', 'Soto']

function randomItem<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }
function randomInt(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min }

async function main() {
  console.log('🎓 Creando 30 estudiantes adicionales...\n')
  const estudiantesCreados = []

  for (let i = 0; i < 30; i++) {
    const carnet = `EST-2026-${(200 + i).toString().padStart(4, '0')}`
    const esHombre = Math.random() < 0.5
    const nombre = esHombre ? randomItem(NOMBRES_H) : randomItem(NOMBRES_M)
    const apellido = `${randomItem(APELLIDOS)} ${randomItem(APELLIDOS)}`
    const carrera = randomItem(CARRERAS)
    const correo = `${nombre.toLowerCase()}.${apellido.toLowerCase().replace(/\s/g, '.')}@unah.edu`
    const telefono = `9${randomInt(0, 9)}${randomInt(0, 9)}${randomInt(0, 9)}-${randomInt(1000, 9999)}`
    const estado = Math.random() < 0.85 ? 'activo' : Math.random() < 0.5 ? 'suspendido' : 'inactivo'

    try {
      const existente = await db.estudiante.findUnique({ where: { carnet } })
      if (existente) {
        estudiantesCreados.push(existente)
        continue
      }
      const nuevo = await db.estudiante.create({
        data: {
          carnet, nombre, apellido, carrera, correo, telefono,
          universidad: 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés',
          estado, color_tarjeta: randomItem(COLORES), template: randomItem(TEMPLATES),
          qr_generado: true,
        },
      })
      estudiantesCreados.push(nuevo)
      console.log(`  ✅ ${carnet} - ${nombre} ${apellido} [${estado}]`)
    } catch (err) {
      console.error(`  ❌ Error con ${carnet}:`, err)
    }
  }

  console.log(`\n📅 Generando asistencias masivas (últimos 30 días)...\n`)

  const ahora = new Date()
  let totalRegistros = 0
  let totalPuntuales = 0
  let totalTardias = 0

  // Generar asistencias para los últimos 30 días (solo laborables)
  for (let offsetDias = 30; offsetDias >= 0; offsetDias--) {
    const dia = new Date(ahora)
    dia.setDate(ahora.getDate() - offsetDias)
    const diaSemana = dia.getDay()

    // Saltar sábados (6) y domingos (0)
    if (diaSemana === 0 || diaSemana === 6) continue

    for (const est of estudiantesCreados) {
      if (est.estado !== 'activo') continue

      // 80% de probabilidad de asistencia
      if (Math.random() > 0.80) continue

      // Determinar si es puntual o tardía
      const esTardia = Math.random() < 0.22 // 22% tardías

      let horaEntrada, minEntrada
      if (esTardia) {
        horaEntrada = 7
        minEntrada = 20 + randomInt(0, 39) // 7:20 - 7:59
        if (minEntrada >= 60) { horaEntrada = 8; minEntrada -= 60 }
        // Algunos muy tarde (8:00-8:45)
        if (Math.random() < 0.3) { horaEntrada = 8; minEntrada = randomInt(0, 45) }
      } else {
        horaEntrada = 6
        minEntrada = 45 + randomInt(0, 29) // 6:45 - 7:14
        if (minEntrada >= 60) { horaEntrada = 7; minEntrada -= 60 }
      }

      const fechaEntrada = new Date(dia)
      fechaEntrada.setHours(horaEntrada, minEntrada, randomInt(0, 59), 0)

      // No crear entradas futuras para hoy
      if (fechaEntrada > ahora) continue

      // Crear entrada
      await db.asistencia.create({
        data: {
          id_estudiante: est.id!,
          carnet: est.carnet,
          fecha_hora: fechaEntrada,
          tipo: 'entrada',
          metodo: Math.random() < 0.85 ? 'qr' : 'manual',
          estado: 'exitoso',
          puntualidad: esTardia ? 'tardia' : 'puntual',
        },
      })
      totalRegistros++
      if (esTardia) totalTardias++; else totalPuntuales++

      // 75% de probabilidad de salida
      if (Math.random() < 0.75) {
        const horaSalida = 12 + randomInt(0, 2) // 12-14
        const minSalida = randomInt(0, 59)
        const fechaSalida = new Date(dia)
        fechaSalida.setHours(horaSalida, minSalida, randomInt(0, 59), 0)

        if (fechaSalida > ahora) continue

        await db.asistencia.create({
          data: {
            id_estudiante: est.id!,
            carnet: est.carnet,
            fecha_hora: fechaSalida,
            tipo: 'salida',
            metodo: Math.random() < 0.85 ? 'qr' : 'manual',
            estado: 'exitoso',
            puntualidad: 'puntual',
          },
        })
        totalRegistros++
      }
    }
  }

  // Asegurar entradas de hoy para varios estudiantes
  const inicioHoy = new Date(ahora)
  inicioHoy.setHours(0, 0, 0, 0)
  const activos = estudiantesCreados.filter(e => e.estado === 'activo')
  let entradasHoy = 0

  for (const est of activos) {
    if (entradasHoy >= 15) break
    if (ahora.getHours() < 6) break

    const yaTiene = await db.asistencia.findFirst({
      where: {
        id_estudiante: est.id,
        tipo: 'entrada',
        estado: 'exitoso',
        fecha_hora: { gte: inicioHoy },
      },
    })
    if (yaTiene) { entradasHoy++; continue }

    if (Math.random() < 0.7) {
      const hora = 6 + randomInt(0, 2) // 6-8
      const min = randomInt(0, 59)
      const fechaEntrada = new Date(ahora)
      fechaEntrada.setHours(hora, min, 0, 0)
      if (fechaEntrada > ahora) continue

      const esTardia = hora > 7 || (hora === 7 && min > 15)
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
      if (esTardia) totalTardias++; else totalPuntuales++
      entradasHoy++
    }
  }

  console.log(`\n${'='.repeat(60)}`)
  console.log('📋 RESUMEN DE DATOS CREADOS')
  console.log('='.repeat(60))
  console.log(`   Estudiantes creados:          ${estudiantesCreados.length}`)
  console.log(`   Registros de asistencia:      ${totalRegistros}`)
  console.log(`   - Puntuales:                  ${totalPuntuales}`)
  console.log(`   - Tardías:                    ${totalTardias}`)
  console.log(`   - Días cubiertos:             ~21 días laborables (últimos 30 días)`)
  console.log(`   - Tasa de asistencia:         ~80%`)
  console.log(`   - Con salida registrada:      ~75%`)
  console.log(`   - Entradas hoy:               ${entradasHoy}`)
  console.log('='.repeat(60))
  console.log(`\n📊 Total en el sistema ahora:`)

  const totalEst = await db.estudiante.count()
  const totalAsist = await db.asistencia.count()
  const totalPunt = await db.asistencia.count({ where: { puntualidad: 'puntual' } })
  const totalTard = await db.asistencia.count({ where: { puntualidad: 'tardia' } })

  console.log(`   Estudiantes totales:          ${totalEst}`)
  console.log(`   Asistencias totales:          ${totalAsist}`)
  console.log(`   - Puntuales:                  ${totalPunt}`)
  console.log(`   - Tardías:                    ${totalTard}`)
  console.log('='.repeat(60))
}

main()
  .catch((e) => { console.error('❌ Error:', e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
