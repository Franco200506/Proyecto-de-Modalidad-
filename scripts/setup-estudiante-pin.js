// Configurar PIN a estudiantes existentes para pruebas.
const { db } = require('/home/z/my-project/src/lib/db.ts');
const bcrypt = require('bcryptjs');

async function main() {
  // Asignar PIN "1234" a los primeros 5 estudiantes activos
  const estudiantes = await db.estudiante.findMany({
    where: { estado: 'activo' },
    take: 5,
    select: { id: true, carnet: true, nombre: true, apellido: true },
  });

  const pinHash = await bcrypt.hash('1234', 10);

  console.log('=== Configurando PIN 1234 a estudiantes de prueba ===\n');
  for (const e of estudiantes) {
    await db.estudiante.update({
      where: { id: e.id },
      data: { pin: pinHash },
    });
    console.log(`✅ ${e.carnet} — ${e.nombre} ${e.apellido} (PIN: 1234)`);
  }

  console.log('\n=== Estudiantes con acceso habilitado ===');
  const conPin = await db.estudiante.findMany({
    where: { pin: { not: null } },
    select: { carnet: true, nombre: true, apellido: true },
  });
  for (const e of conPin) {
    console.log(`  ${e.carnet} — ${e.nombre} ${e.apellido}`);
  }
  console.log(`\nTotal: ${conPin.length} estudiantes con PIN configurado`);
  console.log('\nPara probar como estudiante:');
  console.log('  1. Ve a la pantalla de login');
  console.log('  2. Cambia a la pestaña "Estudiante"');
  console.log(`  3. Ingresa carnet: ${conPin[0]?.carnet}, PIN: 1234`);

  await db.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
