// Verificar usuarios en la BD y crear uno admin conocido si hace falta
const { db } = require('/home/z/my-project/src/lib/db.ts');
const bcrypt = require('bcryptjs');

async function main() {
  const usuarios = await db.usuario.findMany({ select: { id: true, username: true, password: true, rol: true, estado: true } });
  console.log('=== Usuarios en BD ===');
  for (const u of usuarios) {
    console.log(`- ${u.username} | rol=${u.rol} | estado=${u.estado} | hash=${u.password.substring(0, 30)}...`);
    // Verificar contraseñas comunes
    for (const pw of ['admin123', 'Admin123!', 'admin', 'password', '123456', 'Admin123', 'admin@123']) {
      const ok = await bcrypt.compare(pw, u.password);
      if (ok) {
        console.log(`  ✅ contraseña encontrada: ${pw}`);
      }
    }
  }

  // Crear/actualizar usuario admin con contraseña conocida para las capturas
  const nuevaPass = await bcrypt.hash('Captura2026!', 10);
  const admin = await db.usuario.upsert({
    where: { username: 'admin' },
    update: { password: nuevaPass, estado: 'activo' },
    create: {
      username: 'admin',
      password: nuevaPass,
      nombre_completo: 'Administrador',
      rol: 'admin',
      estado: 'activo',
    },
  });
  console.log('\n✅ Admin creado/actualizado con contraseña: Captura2026!');

  await db.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
