/**
 * seed-1000-estudiantes.js — Genera 1000 estudiantes de prueba + ~5000 registros de asistencia.
 *
 * - 1000 estudiantes con carnets EST-2026-0001 .. EST-2026-1000
 * - Nombres, apellidos y carreras aleatorias
 * - PIN "1234" hasheado para que puedan acceder al portal móvil
 * - Algunos estudiantes suspensos/inactivos (~5%)
 * - ~5000 registros de asistencia distribuidos en los últimos 30 días
 * - Mezcla de entradas/salidas, puntuales/tardías, QR/manual
 */
const { db } = require('/home/z/my-project/src/lib/db.ts');
const bcrypt = require('bcryptjs');

const CARRERAS = [
  'Ingeniería de Sistemas',
  'Licenciatura en Computación',
  'Arquitectura y Diseño',
  'Administración de Empresas',
  'Ingeniería Civil',
  'Ingeniería Industrial',
  'Contaduría Pública',
  'Derecho',
];

const NOMBRES_M = [
  'Carlos', 'José', 'Luis', 'Andrés', 'Diego', 'Mateo', 'Sebastián', 'Felipe',
  'Juan', 'Pedro', 'Miguel', 'Ángel', 'Fernando', 'Ricardo', 'Javier', 'Manuel',
  'Alejandro', 'Roberto', 'Eduardo', 'Gabriel', 'Cristian', 'Óscar', 'Raúl', 'Iván',
  'Sergio', 'Adrián', 'Pablo', 'Daniel', 'Hugo', 'Marcos', 'Tomás', 'Emilio',
];
const NOMBRES_F = [
  'María', 'Ana', 'Valeria', 'Gabriela', 'Sofía', 'Isabella', 'Camila', 'Daniela',
  'Paula', 'Alejandra', 'Carolina', 'Lucía', 'Mariana', 'Andrea', 'Fernanda', 'Laura',
  'Cristina', 'Patricia', 'Mónica', 'Elena', 'Rosa', 'Julia', 'Carmen', 'Teresa',
  'Victoria', 'Claudia', 'Silvia', 'Marta', 'Beatriz', 'Natalia', 'Eugenia', 'Rocío',
];
const APELLIDOS = [
  'Mendoza', 'Gómez', 'Ruiz', 'Castillo', 'Torres', 'Ramírez', 'Flores', 'Aguilar',
  'Hernández', 'López', 'Martínez', 'González', 'Pérez', 'Sánchez', 'Ramírez', 'Cruz',
  'Reyes', 'Morales', 'Ortiz', 'Gutiérrez', 'Chávez', 'Aguirre', 'Cano', 'Vega',
  'Ríos', 'Salazar', 'Velásquez', 'Cifuentes', 'Menchú', 'Tzoc', 'Ixcot', 'Chuy',
  'Pichiyá', 'Tum', 'Pop', 'Matzar', 'Sakic', 'Batz', 'Cabrera', 'Estrada',
];

function randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// Generar nombre completo (50% masculino, 50% femenino)
function generarNombre() {
  const esMasculino = Math.random() < 0.5;
  const nombre = esMasculino ? randomChoice(NOMBRES_M) : randomChoice(NOMBRES_F);
  const apellido1 = randomChoice(APELLIDOS);
  const apellido2 = randomChoice(APELLIDOS);
  return { nombre, apellido: `${apellido1} ${apellido2}` };
}

// Generar correo institucional a partir del nombre
function generarCorreo(nombre, apellido, carnet) {
  const limpio = (nombre + '.' + apellido.split(' ')[0])
    .toLowerCase()
    .replace(/á/g, 'a').replace(/é/g, 'e').replace(/í/g, 'i')
    .replace(/ó/g, 'o').replace(/ú/g, 'u').replace(/ñ/g, 'n')
    .replace(/[^a-z.]/g, '');
  return `${limpio}@unahur.edu.gt`;
}

// Generar un timestamp aleatorio en los últimos 30 días
function fechaAleatoriaUltimos30Dias() {
  const ahora = new Date();
  const diasAtras = randomInt(0, 29);
  const fecha = new Date(ahora);
  fecha.setDate(ahora.getDate() - diasAtras);
  // Hora entre 6:50 AM y 8:30 PM
  const hora = randomInt(6, 20);
  const minuto = randomInt(0, 59);
  const segundo = randomInt(0, 59);
  fecha.setHours(hora, minuto, segundo, 0);
  return fecha;
}

async function main() {
  const totalEstudiantes = 1000;
  console.log(`=== Generando ${totalEstudiantes} estudiantes ===\n`);

  // Hashear PIN común "1234" una sola vez
  const pinHash = await bcrypt.hash('1234', 10);

  // Configurar horario por defecto si no existe
  let horario = await db.horarioConfig.findFirst({ where: { activo: true } });
  if (!horario) {
    horario = await db.horarioConfig.create({
      data: { hora_entrada: '07:00', tolerancia_min: 15, activo: true },
    });
  }
  console.log(`Horario activo: entrada ${horario.hora_entrada}, tolerancia ${horario.tolerancia_min} min`);

  // Limpiar datos existentes para evitar conflictos de carnet duplicado
  console.log('Limpiando datos existentes...');
  await db.asistencia.deleteMany({});
  await db.estudiante.deleteMany({});
  console.log('Datos anteriores eliminados.\n');

  // Parsear hora de entrada del horario
  const [horaEntrada, minEntrada] = horario.hora_entrada.split(':').map(Number);
  const limiteMinutos = horaEntrada * 60 + minEntrada + horario.tolerancia_min;

  // Generar estudiantes en lotes de 100 para no saturar memoria
  const BATCH_SIZE = 100;
  let estudiantesCreados = 0;

  for (let batch = 0; batch < totalEstudiantes / BATCH_SIZE; batch++) {
    const estudiantesBatch = [];
    for (let i = 0; i < BATCH_SIZE; i++) {
      const idx = batch * BATCH_SIZE + i + 1;
      const carnet = `EST-2026-${String(idx).padStart(4, '0')}`;
      const { nombre, apellido } = generarNombre();
      const carrera = randomChoice(CARRERAS);
      const correo = generarCorreo(nombre, apellido, carnet);

      // 5% de estudiantes inactivos/suspendidos
      let estado = 'activo';
      const rand = Math.random();
      if (rand < 0.03) estado = 'suspendido';
      else if (rand < 0.05) estado = 'inactivo';

      // Colores aleatorios
      const colores = ['azul', 'verde', 'morado', 'rojo', 'naranja', 'gris'];
      const templates = ['minimalista', 'zona-verde', 'clasico', 'moderno', 'corporativo'];

      estudiantesBatch.push({
        carnet,
        nombre,
        apellido,
        carrera,
        correo,
        telefono: `+502 ${randomInt(2000, 9999)}-${randomInt(1000, 9999)}`,
        color_tarjeta: randomChoice(colores),
        template: randomChoice(templates),
        pin: estado === 'activo' ? pinHash : null,
        estado,
        qr_generado: true,
      });
    }

    // Insertar lote con createMany
    await db.estudiante.createMany({ data: estudiantesBatch });
    estudiantesCreados += estudiantesBatch.length;
    console.log(`  Lote ${batch + 1}/${totalEstudiantes / BATCH_SIZE}: ${estudiantesCreados} estudiantes creados`);
  }

  console.log(`\n✅ ${estudiantesCreados} estudiantes creados`);

  // Generar registros de asistencia
  console.log(`\n=== Generando registros de asistencia ===\n`);
  const TOTAL_REGISTROS = 5000;
  let registrosCreados = 0;

  // Obtener IDs de estudiantes activos
  const estudiantesActivos = await db.estudiante.findMany({
    where: { estado: 'activo' },
    select: { id: true, carnet: true },
  });
  console.log(`Estudiantes activos disponibles: ${estudiantesActivos.length}`);

  const REG_BATCH = 500;
  for (let batch = 0; batch < TOTAL_REGISTROS / REG_BATCH; batch++) {
    const registrosBatch = [];

    for (let i = 0; i < REG_BATCH; i++) {
      const estudiante = randomChoice(estudiantesActivos);
      const fechaHora = fechaAleatoriaUltimos30Dias();

      // Determinar tipo: 70% entrada, 30% salida
      const tipo = Math.random() < 0.7 ? 'entrada' : 'salida';

      // Método: 80% QR, 20% manual
      const metodo = Math.random() < 0.8 ? 'qr' : 'manual';

      // Calcular puntualidad para entradas
      let puntualidad = 'puntual';
      if (tipo === 'entrada') {
        const minutosDelDia = fechaHora.getHours() * 60 + fechaHora.getMinutes();
        if (minutosDelDia > limiteMinutos) {
          puntualidad = 'tardia';
        }
      }

      registrosBatch.push({
        id_estudiante: estudiante.id,
        carnet: estudiante.carnet,
        fecha_hora: fechaHora,
        tipo,
        metodo,
        estado: 'exitoso',
        puntualidad,
      });
    }

    await db.asistencia.createMany({ data: registrosBatch });
    registrosCreados += registrosBatch.length;
    console.log(`  Lote ${batch + 1}/${TOTAL_REGISTROS / REG_BATCH}: ${registrosCreados} registros creados`);
  }

  console.log(`\n✅ ${registrosCreados} registros de asistencia creados`);

  // Resumen final
  console.log('\n=== RESUMEN FINAL ===');
  const totalEst = await db.estudiante.count();
  const totalAct = await db.estudiante.count({ where: { estado: 'activo' } });
  const totalSusp = await db.estudiante.count({ where: { estado: 'suspendido' } });
  const totalInact = await db.estudiante.count({ where: { estado: 'inactivo' } });
  const totalConPin = await db.estudiante.count({ where: { pin: { not: null } } });
  const totalAsist = await db.asistencia.count();
  const totalEntradas = await db.asistencia.count({ where: { tipo: 'entrada' } });
  const totalSalidas = await db.asistencia.count({ where: { tipo: 'salida' } });
  const totalPunt = await db.asistencia.count({ where: { tipo: 'entrada', puntualidad: 'puntual' } });
  const totalTard = await db.asistencia.count({ where: { tipo: 'entrada', puntualidad: 'tardia' } });
  const totalQR = await db.asistencia.count({ where: { metodo: 'qr' } });
  const totalManual = await db.asistencia.count({ where: { metodo: 'manual' } });

  console.log(`Estudiantes totales: ${totalEst}`);
  console.log(`  - Activos: ${totalAct}`);
  console.log(`  - Suspendidos: ${totalSusp}`);
  console.log(`  - Inactivos: ${totalInact}`);
  console.log(`  - Con PIN habilitado: ${totalConPin}`);
  console.log(``);
  console.log(`Registros de asistencia: ${totalAsist}`);
  console.log(`  - Entradas: ${totalEntradas} (puntuales: ${totalPunt}, tardías: ${totalTard})`);
  console.log(`  - Salidas: ${totalSalidas}`);
  console.log(`  - Método QR: ${totalQR}`);
  console.log(`  - Método manual: ${totalManual}`);
  console.log(``);
  console.log(`Credenciales de prueba para estudiante:`);
  console.log(`  Carnet: EST-2026-0001, PIN: 1234`);
  console.log(`  Carnet: EST-2026-0500, PIN: 1234`);
  console.log(`  Carnet: EST-2026-1000, PIN: 1234`);

  await db.$disconnect();
}

main().catch(e => { console.error('❌', e); process.exit(1); });
