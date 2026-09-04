// Restaurar credenciales originales del sistema
const { db } = require('/home/z/my-project/src/lib/db.ts');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('=== Restaurando credenciales originales ===\n');

  // 1. Asegurar que el usuario "admin" existe con password "adminpassword"
  const adminHash = await bcrypt.hash('adminpassword', 10);
  const admin = await db.usuario.upsert({
    where: { username: 'admin' },
    update: { password: adminHash, estado: 'activo', rol: 'admin', nombre_completo: 'Administrador General' },
    create: {
      username: 'admin',
      password: adminHash,
      nombre_completo: 'Administrador General',
      rol: 'admin',
      estado: 'activo',
    },
  });
  console.log(`✅ Admin creado/actualizado: ${admin.username} | rol=${admin.rol} | estado=${admin.estado}`);

  // 2. Asegurar que el usuario "jose.cordonero" existe con password "12345" y rol guardia
  const guardiaHash = await bcrypt.hash('12345', 10);
  const guardia = await db.usuario.upsert({
    where: { username: 'jose.cordonero' },
    update: { password: guardiaHash, estado: 'activo', rol: 'guardia' },
    create: {
      username: 'jose.cordonero',
      password: guardiaHash,
      nombre_completo: 'José Cordón Navas',
      rol: 'guardia',
      estado: 'activo',
    },
  });
  console.log(`✅ Guardia creado/actualizado: ${guardia.username} | rol=${guardia.rol} | estado=${guardia.estado}`);

  // 3. Listar todos los usuarios actuales para verificación
  console.log('\n=== Usuarios en el sistema ===');
  const todos = await db.usuario.findMany({
    select: { id: true, username: true, nombre_completo: true, rol: true, estado: true },
    orderBy: { id: 'asc' },
  });
  for (const u of todos) {
    console.log(`  #${u.id} | ${u.username} | ${u.nombre_completo} | rol=${u.rol} | estado=${u.estado}`);
  }

  await db.$disconnect();
  console.log('\n✅ Credenciales restauradas:');
  console.log('   Admin:    admin / adminpassword');
  console.log('   Guardia:  jose.cordonero / 12345');
}

main().catch(e => { console.error('❌', e); process.exit(1); });
