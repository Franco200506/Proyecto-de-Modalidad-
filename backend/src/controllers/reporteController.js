const { Estudiante, Asistencia } = require('../models');
const sequelize = require('../config/database');

exports.getReportePorcentajeEstudiantes = async (req, res) => {
  try {
    // 1. Contar el número total de días en los que ha habido al menos un registro de entrada exitoso
    // En MySQL, podemos usar DATE(fecha_hora)
    const totalDiasClase = await Asistencia.count({
      distinct: true,
      col: sequelize.fn('DATE', sequelize.col('fecha_hora')),
      where: { tipo: 'entrada', estado: 'exitoso' }
    });

    // 2. Obtener las asistencias exitosas tipo 'entrada' por cada estudiante
    const asistenciasPorEstudiante = await Asistencia.findAll({
      attributes: [
        'id_estudiante',
        [sequelize.fn('COUNT', sequelize.col('Asistencia.id')), 'total_entradas']
      ],
      where: { tipo: 'entrada', estado: 'exitoso' },
      group: ['id_estudiante']
    });

    // Crear un mapa para búsqueda rápida
    const mapaAsistencias = {};
    asistenciasPorEstudiante.forEach(a => {
      mapaAsistencias[a.id_estudiante] = parseInt(a.get('total_entradas'), 10) || 0;
    });

    // 3. Obtener todos los estudiantes
    const estudiantes = await Estudiante.findAll({
      order: [['apellido', 'ASC'], ['nombre', 'ASC']]
    });

    // 4. Calcular el porcentaje para cada uno
    const reporte = estudiantes.map(e => {
      const asistencias = mapaAsistencias[e.id] || 0;
      const porcentaje = totalDiasClase > 0 
        ? Math.round((asistencias / totalDiasClase) * 100) 
        : 0; // Si no hay días registrados en el sistema, es 0%
      
      return {
        id: e.id,
        carnet: e.carnet,
        nombre: e.nombre,
        apellido: e.apellido,
        nombre_completo: `${e.nombre} ${e.apellido}`,
        carrera: e.carrera,
        estado: e.estado,
        asistencias,
        totalDiasClase,
        porcentaje
      };
    });

    res.json({
      totalDiasClase,
      reporte
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
