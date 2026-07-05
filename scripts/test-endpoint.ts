// Test end-to-end: simula una llamada HTTP al endpoint POST /api/asistencias/registrar
// Genera un token JWT válido y registra una entrada manual para verificar que
// el campo puntualidad se calcula correctamente.
import { db } from '../src/lib/db'
import { signToken } from '../src/lib/auth'

async function main() {
  // Buscar un estudiante activo
  const estudiante = await db.estudiante.findFirst({ where: { estado: 'activo' } })
  if (!estudiante) {
    console.error('No hay estudiantes activos')
    process.exit(1)
  }

  // Buscar un usuario admin
  const usuario = await db.usuario.findFirst({ where: { rol: 'admin' } })
  if (!usuario) {
    console.error('No hay usuario admin')
    process.exit(1)
  }

  // Generar token JWT válido
  const token = signToken({
    id: usuario.id,
    username: usuario.username,
    rol: usuario.rol as 'admin' | 'guardia',
    nombre_completo: usuario.nombre_completo,
  })

  console.log('=== Test end-to-end del endpoint POST /api/asistencias/registrar ===')
  console.log(`Estudiante: ${estudiante.nombre} ${estudiante.apellido} (${estudiante.carnet})`)
  console.log(`Usuario: ${usuario.username} (${usuario.rol})`)
  console.log(`Hora actual Guatemala: ${new Date().toLocaleString('es-GT', { timeZone: 'America/Guatemala' })}`)
  console.log('')

  // Hacer la petición HTTP real al endpoint
  const baseUrl = 'http://localhost:3000'
  const url = `${baseUrl}/api/asistencias/registrar`

  console.log(`POST ${url}`)
  console.log('Authorization: Bearer <JWT>')
  console.log('Body:', { carnet: estudiante.carnet, tipo: 'entrada', metodo: 'manual' })
  console.log('')

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        carnet: estudiante.carnet,
        tipo: 'entrada',
        metodo: 'manual',
      }),
    })

    const status = res.status
    const data = await res.json()

    console.log(`HTTP Status: ${status}`)
    console.log('Response:', JSON.stringify(data, null, 2))

    if (data.puntualidad) {
      const horaLocal = new Date(data.fecha_hora).toLocaleString('es-GT', { timeZone: 'America/Guatemala' })
      console.log('')
      console.log('=== Verificación ===')
      console.log(`Registro #${data.id} a las ${horaLocal}`)
      console.log(`puntualidad = ${data.puntualidad}`)

      // Verificar manualmente si el resultado es correcto
      const { evaluarPuntualidad } = await import('../src/app/api/horario/route')
      const esperado = await evaluarPuntualidad(new Date(data.fecha_hora))
      console.log(`Esperado: ${esperado}`)
      if (data.puntualidad === esperado) {
        console.log('✅ FIX FUNCIONANDO CORRECTAMENTE')
      } else {
        console.log('❌ AÚN HAY PROBLEMA')
      }
    } else {
      console.log('❌ El endpoint no devolvió el campo puntualidad')
    }
  } catch (err) {
    console.error('Error en la petición:', err)
  }

  await db.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
