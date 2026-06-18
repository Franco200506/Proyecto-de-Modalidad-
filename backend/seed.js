const { sequelize, Usuario, Estudiante, Asistencia } = require('./src/models');

async function seed() {
  try {
    // Sincronizar base de datos
    await sequelize.sync({ force: true });
    console.log('✅ Base de datos limpiada y sincronizada.');

    // 1. Crear usuarios por defecto
    const admin = await Usuario.create({
      username: 'admin',
      password: 'adminpassword', // Se encripta en el gancho beforeCreate del modelo
      nombre_completo: 'Administrador General',
      rol: 'admin',
      estado: 'activo'
    });
    console.log('✅ Usuario Administrador creado (User: admin / Pass: adminpassword)');

    const guardia = await Usuario.create({
      username: 'guardia',
      password: 'guardiapassword',
      nombre_completo: 'Guardia de Seguridad',
      rol: 'guardia',
      estado: 'activo'
    });
    console.log('✅ Usuario Guardia creado (User: guardia / Pass: guardiapassword)');

    // 2. Crear estudiantes semilla
    const estudiantesData = [
      {
        carnet: 'EST-2026-0001',
        nombre: 'Carlos',
        apellido: 'Mendoza',
        carrera: 'Ingeniería de Sistemas',
        correo: 'carlos.mendoza@universidad.edu',
        telefono: '7890-1234',
        estado: 'activo',
        qr_generado: true
      },
      {
        carnet: 'EST-2026-0002',
        nombre: 'Valeria',
        apellido: 'Gómez',
        carrera: 'Licenciatura en Computación',
        correo: 'valeria.gomez@universidad.edu',
        telefono: '7654-3210',
        estado: 'activo',
        qr_generado: true
      },
      {
        carnet: 'EST-2026-0003',
        nombre: 'Alejandro',
        apellido: 'Ruiz',
        carrera: 'Ingeniería de Sistemas',
        correo: 'alejandro.ruiz@universidad.edu',
        telefono: '6012-3456',
        estado: 'activo',
        qr_generado: true
      },
      {
        carnet: 'EST-2026-0004',
        nombre: 'Gabriela',
        apellido: 'Castillo',
        carrera: 'Arquitectura y Diseño',
        correo: 'gabriela.castillo@universidad.edu',
        telefono: '6123-4567',
        estado: 'activo',
        qr_generado: true
      },
      {
        carnet: 'EST-2026-0005',
        nombre: 'Fernando',
        apellido: 'Morales',
        carrera: 'Ingeniería de Sistemas',
        correo: 'fernando.morales@universidad.edu',
        telefono: '6234-5678',
        estado: 'suspendido',
        qr_generado: true
      },
      {
        carnet: 'EST-2026-0006',
        nombre: 'Sofía',
        apellido: 'Herrera',
        carrera: 'Administración de Empresas',
        correo: 'sofia.herrera@universidad.edu',
        telefono: '6345-6789',
        estado: 'inactivo',
        qr_generado: true
      }
    ];

    const estudiantes = await Estudiante.bulkCreate(estudiantesData);
    console.log('✅ Estudiantes de prueba creados.');

    // 3. Crear registros de asistencia históricos y del día de hoy
    const hoy = new Date();
    
    // Asistencias históricas para simular el gráfico de barra semanal
    // Lun, Mar, Mié, Jue, Vie, Sáb de la semana corriente/pasada
    const asistenciasHistoricas = [];
    const diasSemana = [1, 2, 3, 4, 5]; // Lun a Vie
    
    for (const diaOffset of [4, 3, 2, 1]) {
      const fechaHist = new Date(hoy);
      fechaHist.setDate(hoy.getDate() - diaOffset);
      
      // Asegurarnos de que no caiga fin de semana si queremos simular días de clase
      if (fechaHist.getDay() !== 0 && fechaHist.getDay() !== 6) {
        // Simular que algunos estudiantes entraron ese día
        const horaEntrada = new Date(fechaHist);
        horaEntrada.setHours(7, 30 + Math.floor(Math.random() * 20), 0);
        
        const horaSalida = new Date(fechaHist);
        horaSalida.setHours(12, 10 + Math.floor(Math.random() * 30), 0);

        // Carlos Gómez asiste
        asistenciasHistoricas.push({
          id_estudiante: estudiantes[0].id,
          carnet: estudiantes[0].carnet,
          fecha_hora: horaEntrada,
          tipo: 'entrada',
          metodo: 'qr',
          estado: 'exitoso'
        });
        asistenciasHistoricas.push({
          id_estudiante: estudiantes[0].id,
          carnet: estudiantes[0].carnet,
          fecha_hora: horaSalida,
          tipo: 'salida',
          metodo: 'qr',
          estado: 'exitoso'
        });

        // Valeria Gómez asiste
        const horaEntradaVal = new Date(fechaHist);
        horaEntradaVal.setHours(8, 0 + Math.floor(Math.random() * 15), 0);
        asistenciasHistoricas.push({
          id_estudiante: estudiantes[1].id,
          carnet: estudiantes[1].carnet,
          fecha_hora: horaEntradaVal,
          tipo: 'entrada',
          metodo: 'qr',
          estado: 'exitoso'
        });
      }
    }

    // Registrar asistencias de hoy (Carlos y Valeria presentes hoy)
    const entradaCarlosHoy = new Date(hoy);
    entradaCarlosHoy.setHours(8, 0, 0);
    asistenciasHistoricas.push({
      id_estudiante: estudiantes[0].id,
      carnet: estudiantes[0].carnet,
      fecha_hora: entradaCarlosHoy,
      tipo: 'entrada',
      metodo: 'qr',
      estado: 'exitoso'
    });

    const entradaValeriaHoy = new Date(hoy);
    entradaValeriaHoy.setHours(8, 15, 0);
    asistenciasHistoricas.push({
      id_estudiante: estudiantes[1].id,
      carnet: estudiantes[1].carnet,
      fecha_hora: entradaValeriaHoy,
      tipo: 'entrada',
      metodo: 'qr',
      estado: 'exitoso'
    });

    await Asistencia.bulkCreate(asistenciasHistoricas);
    console.log('✅ Asistencias semilla creadas (para poblar dashboard).');
    
    console.log('🎉 Inicialización completada exitosamente.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error ejecutando la semilla:', error);
    process.exit(1);
  }
}

seed();
