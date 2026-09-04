// Script temporal para inspeccionar la BD y reproducir el bug
import { db } from '../src/lib/db'

async function main() {
  const config = await db.horarioConfig.findFirst({ where: { activo: true } })
  console.log('=== HorarioConfig activo ===')
  console.log(JSON.stringify(config, null, 2))

  console.log('\n=== Últimos 15 asistencias ===')
  const asistencias = await db.asistencia.findMany({
    take: 15,
    orderBy: { fecha_hora: 'desc' },
    select: {
      id: true,
      carnet: true,
      fecha_hora: true,
      tipo: true,
      metodo: true,
      puntualidad: true,
    },
  })
  for (const a of asistencias) {
    const isoLocal = new Date(a.fecha_hora).toLocaleString('es-GT', { timeZone: 'America/Guatemala' })
    console.log(`#${a.id} carnet=${a.carnet} hora_local=${isoLocal} tipo=${a.tipo} metodo=${a.metodo} puntualidad=${a.puntualidad}`)
  }

  console.log('\n=== Test evaluarPuntualidad con hora actual ===')
  const { evaluarPuntualidad } = await import('../src/app/api/horario/route')
  const ahora = new Date()
  console.log('Hora actual (UTC ISO):', ahora.toISOString())
  console.log('Hora actual (Guatemala):', ahora.toLocaleString('es-GT', { timeZone: 'America/Guatemala' }))
  const resultado = await evaluarPuntualidad(ahora)
  console.log('Resultado evaluarPuntualidad(ahora):', resultado)

  // Simular una hora tardía: 19:15 (7:15 PM) si horario = 19:00 + 15 min
  if (config) {
    const [h, m] = config.hora_entrada.split(':').map(Number)
    const limite = new Date(ahora)
    limite.setHours(h, m + config.tolerancia_min, 0, 0)
    console.log(`\nLímite calculado: ${limite.toLocaleString('es-GT', { timeZone: 'America/Guatemala' })}`)

    // Test exactamente en el límite
    const t1 = new Date(limite)
    const r1 = await evaluarPuntualidad(t1)
    console.log(`En el límite exacto (${t1.toLocaleTimeString('es-GT', { timeZone: 'America/Guatemala' })}): ${r1}`)

    // Test 1 minuto después del límite
    const t2 = new Date(limite)
    t2.setMinutes(t2.getMinutes() + 1)
    const r2 = await evaluarPuntualidad(t2)
    console.log(`1 min después del límite (${t2.toLocaleTimeString('es-GT', { timeZone: 'America/Guatemala' })}): ${r2}`)

    // Test 1 minuto antes del límite
    const t3 = new Date(limite)
    t3.setMinutes(t3.getMinutes() - 1)
    const r3 = await evaluarPuntualidad(t3)
    console.log(`1 min antes del límite (${t3.toLocaleTimeString('es-GT', { timeZone: 'America/Guatemala' })}): ${r3}`)
  }

  await db.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
