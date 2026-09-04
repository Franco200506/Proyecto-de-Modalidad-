// Script para reparar registros de ENTRADA con puntualidad mal calculada por bug de TZ.
// Recorre todos los registros de entrada exitosos, recalcula puntualidad con la
// función corregida, y actualiza los que no coinciden.
import { db } from '../src/lib/db'
import { evaluarPuntualidad } from '../src/app/api/horario/route'

async function main() {
  const entradas = await db.asistencia.findMany({
    where: { tipo: 'entrada', estado: 'exitoso' },
    orderBy: { fecha_hora: 'desc' },
    select: { id: true, carnet: true, fecha_hora: true, puntualidad: true },
  })

  console.log(`Revisando ${entradas.length} registros de entrada...`)

  let corregidos = 0
  let yaOk = 0

  for (const a of entradas) {
    const nueva = await evaluarPuntualidad(a.fecha_hora)
    if (nueva !== a.puntualidad) {
      await db.asistencia.update({
        where: { id: a.id },
        data: { puntualidad: nueva },
      })
      const horaLocal = a.fecha_hora.toLocaleString('es-GT', { timeZone: 'America/Guatemala' })
      console.log(`  [FIX] #${a.id} carnet=${a.carnet} hora=${horaLocal} | ${a.puntualidad} → ${nueva}`)
      corregidos++
    } else {
      yaOk++
    }
  }

  console.log(`\n=== Resumen ===`)
  console.log(`Total revisados: ${entradas.length}`)
  console.log(`Corregidos: ${corregidos}`)
  console.log(`Ya estaban OK: ${yaOk}`)

  await db.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
