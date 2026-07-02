// Script para crear un usuario guardia de seguridad dedicado.
// Ejecutar con: bun run scripts/crear-usuario-guardia.ts
import { db } from '../src/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  const username = 'guardia'
  const password = 'guardia2026'
  const nombreCompleto = 'Guardia de Seguridad del Portón'

  console.log('🔐 Creando usuario guardia de seguridad...')
  console.log(`   Usuario: ${username}`)
  console.log(`   Nombre:  ${nombreCompleto}`)

  // Verificar si ya existe
  const existente = await db.usuario.findUnique({ where: { username } })

  if (existente) {
    // Actualizar la contraseña y el nombre
    console.log('   → El usuario ya existe. Actualizando contraseña y nombre...')
    const hashedPassword = await bcrypt.hash(password, 10)
    await db.usuario.update({
      where: { id: existente.id },
      data: {
        password: hashedPassword,
        nombre_completo: nombreCompleto,
        rol: 'guardia',
        estado: 'activo',
      },
    })
    console.log('   ✅ Usuario actualizado correctamente')
  } else {
    // Crear nuevo
    const hashedPassword = await bcrypt.hash(password, 10)
    const nuevo = await db.usuario.create({
      data: {
        username,
        password: hashedPassword,
        nombre_completo: nombreCompleto,
        rol: 'guardia',
        estado: 'activo',
      },
    })
    console.log('   ✅ Usuario creado correctamente (ID:', nuevo.id + ')')
  }

  // Verificación: probar login
  console.log('\n🧪 Verificando login...')
  const usuario = await db.usuario.findUnique({ where: { username } })
  if (!usuario) {
    throw new Error('Error: usuario no encontrado tras creación')
  }
  const passwordValida = await bcrypt.compare(password, usuario.password)
  if (!passwordValida) {
    throw new Error('Error: la verificación de contraseña falló')
  }
  console.log('   ✅ Login verificado correctamente')

  console.log('\n' + '='.repeat(60))
  console.log('📋 USUARIO GUARDIA DE SEGURIDAD CREADO')
  console.log('='.repeat(60))
  console.log(`   Usuario:     ${username}`)
  console.log(`   Contraseña:  ${password}`)
  console.log(`   Nombre:      ${nombreCompleto}`)
  console.log(`   Rol:         guardia`)
  console.log(`   Estado:      activo`)
  console.log('='.repeat(60))
  console.log('\n💡 Cómo usar:')
  console.log('   1. Abre el sistema en el navegador')
  console.log('   2. Inicia sesión con estas credenciales')
  console.log('   3. Serás redirigido al "Portón Principal — Lector QR"')
  console.log('   4. Escanea el QR de un estudiante para registrar asistencia')
  console.log('   5. Al final del turno, pulsa "Exportar Word" para descargar el historial')
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
