const { Estudiante, Asistencia } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// CRUD
exports.getAll = async (req, res) => {
  try {
    const estudiantes = await Estudiante.findAll({
      order: [['fecha_registro', 'DESC']]
    });
    res.json(estudiantes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }
    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getByCarnet = async (req, res) => {
  try {
    const estudiante = await Estudiante.findOne({
      where: { carnet: req.params.carnet }
    });
    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }
    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { carnet, nombre, apellido, carrera, correo, telefono, estado } = req.body;
    
    // Verificar si el carnet existe
    const existe = await Estudiante.findOne({ where: { carnet } });
    if (existe) {
      return res.status(400).json({ error: 'El carnet ya está registrado' });
    }

    const estudiante = await Estudiante.create({
      carnet,
      nombre,
      apellido,
      carrera,
      correo,
      telefono,
      estado,
      qr_generado: true
    });

    res.status(201).json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    await estudiante.update(req.body);
    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    await estudiante.destroy();
    res.json({ message: 'Estudiante eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Estadísticas para Dashboard
exports.getEstadisticas = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const [totalEstudiantes, asistenciasHoy, ultimosRegistros, distribucionCarreras] = await Promise.all([
      Estudiante.count({ where: { estado: 'activo' } }),
      Asistencia.count({
        where: {
          fecha_hora: { [Op.gte]: hoy, [Op.lt]: manana },
          tipo: 'entrada',
          estado: 'exitoso'
        }
      }),
      Asistencia.findAll({
        where: { estado: 'exitoso' },
        order: [['fecha_hora', 'DESC']],
        limit: 10,
        include: [
          {
            model: Estudiante,
            as: 'Estudiante',
            attributes: ['nombre', 'apellido', 'carrera']
          }
        ]
      }),
      Estudiante.findAll({
        attributes: [
          'carrera',
          [sequelize.fn('COUNT', sequelize.col('id')), 'cantidad']
        ],
        where: { estado: 'activo' },
        group: ['carrera']
      })
    ]);

    // Generar datos de asistencia de los últimos 7 días
    const asistenciaSemanal = [];
    const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      
      const dSiguiente = new Date(d);
      dSiguiente.setDate(dSiguiente.getDate() + 1);

      const count = await Asistencia.count({
        where: {
          fecha_hora: { [Op.gte]: d, [Op.lt]: dSiguiente },
          tipo: 'entrada',
          estado: 'exitoso'
        }
      });

      asistenciaSemanal.push({
        dia: diasSemana[d.getDay()],
        cantidad: count
      });
    }

    const estadisticas = {
      totalEstudiantes,
      presentesHoy: asistenciasHoy,
      ausentesHoy: Math.max(0, totalEstudiantes - asistenciasHoy),
      porcentajeAsistencia: totalEstudiantes > 0 
        ? Math.round((asistenciasHoy / totalEstudiantes) * 100) 
        : 0,
      distribucionCarreras: distribucionCarreras.map(c => ({
        carrera: c.carrera,
        cantidad: parseInt(c.get('cantidad'), 10) || 0
      })),
      asistenciaSemanal,
      ultimosRegistros: ultimosRegistros.map(a => ({
        id: a.id,
        carnet: a.carnet,
        tipo: a.tipo,
        fecha_hora: a.fecha_hora,
        nombre_completo: a.Estudiante ? `${a.Estudiante.nombre} ${a.Estudiante.apellido}` : 'Estudiante Eliminado',
        carrera: a.Estudiante ? a.Estudiante.carrera : 'N/A'
      }))
    };

    res.json(estadisticas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
