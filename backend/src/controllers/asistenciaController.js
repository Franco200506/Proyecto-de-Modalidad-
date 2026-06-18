const { Asistencia, Estudiante } = require('../models');
const { Op } = require('sequelize');

exports.registrar = async (req, res) => {
  try {
    const { carnet, tipo, metodo = 'qr' } = req.body;

    // Buscar estudiante
    const estudiante = await Estudiante.findOne({ where: { carnet } });
    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    if (estudiante.estado !== 'activo') {
      return res.status(403).json({ 
        error: `Acceso denegado. Estudiante ${estudiante.estado}` 
      });
    }

    // Verificar si ya hay registro hoy (para control de entrada/salida)
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const registroHoy = await Asistencia.findOne({
      where: {
        carnet,
        fecha_hora: { [Op.gte]: hoy, [Op.lt]: manana },
        estado: 'exitoso'
      },
      order: [['fecha_hora', 'DESC']]
    });

    let tipoFinal = tipo;
    if (!tipo) {
      tipoFinal = registroHoy && registroHoy.tipo === 'entrada' ? 'salida' : 'entrada';
    }

    // Registrar asistencia
    const asistencia = await Asistencia.create({
      id_estudiante: estudiante.id,
      carnet,
      tipo: tipoFinal,
      metodo,
      estado: 'exitoso'
    });

    res.status(201).json({
      ...asistencia.toJSON(),
      estudiante: {
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        carrera: estudiante.carrera
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getHistorial = async (req, res) => {
  try {
    const { carnet } = req.params;
    const asistencias = await Asistencia.findAll({
      where: { carnet },
      order: [['fecha_hora', 'DESC']],
      limit: 50
    });
    res.json(asistencias);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getReporteGeneral = async (req, res) => {
  try {
    const { fechaInicio, fechaFin, carrera, tipo } = req.query;
    
    const where = { estado: 'exitoso' };
    
    // Filtro por fecha (rango)
    if (fechaInicio && fechaFin) {
      // Ajustar fechaFin para incluir todo el día
      const fin = new Date(fechaFin);
      fin.setHours(23, 59, 59, 999);
      where.fecha_hora = {
        [Op.gte]: new Date(fechaInicio),
        [Op.lte]: fin
      };
    } else if (fechaInicio) {
      where.fecha_hora = {
        [Op.gte]: new Date(fechaInicio)
      };
    } else if (fechaFin) {
      const fin = new Date(fechaFin);
      fin.setHours(23, 59, 59, 999);
      where.fecha_hora = {
        [Op.lte]: fin
      };
    }

    // Filtro por tipo (entrada/salida)
    if (tipo) {
      where.tipo = tipo;
    }

    // Filtro por carrera
    const estudianteWhere = {};
    if (carrera) {
      estudianteWhere.carrera = carrera;
    }

    const asistencias = await Asistencia.findAll({
      where,
      include: [
        {
          model: Estudiante,
          as: 'Estudiante',
          where: Object.keys(estudianteWhere).length > 0 ? estudianteWhere : undefined,
          attributes: ['nombre', 'apellido', 'carrera']
        }
      ],
      order: [['fecha_hora', 'DESC']]
    });

    res.json(asistencias);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
