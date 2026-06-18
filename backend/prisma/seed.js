const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Crear usuario admin
  const hashed = await bcrypt.hash('admin123', 10);

  await prisma.usuario.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashed,
      nombre_completo: 'Administrador',
      rol: 'admin'
    }
  });

  // Crear algunos estudiantes
  const estudiantes = [
    {
      carnet: 'EST-2023-0001',
      nombre: 'Juan',
      apellido: 'Pérez',
      carrera: 'Ingeniería',
      correo: 'juan.perez@example.com'
    },
    {
      carnet: 'EST-2023-0002',
      nombre: 'María',
      apellido: 'Gómez',
      carrera: 'Medicina',
      correo: 'maria.gomez@example.com'
    }
  ];

  for (const e of estudiantes) {
    await prisma.estudiante.upsert({
      where: { carnet: e.carnet },
      update: {},
      create: e
    });
  }

  console.log('Seed complete');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
