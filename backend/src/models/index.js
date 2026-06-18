const sequelize = require('../config/database');
const Estudiante = require('./Estudiante');
const Asistencia = require('./Asistencia');
const Usuario = require('./Usuario');

// Relaciones
Estudiante.hasMany(Asistencia, {
  foreignKey: 'id_estudiante',
  as: 'asistencias',
  onDelete: 'CASCADE'
});

Asistencia.belongsTo(Estudiante, {
  foreignKey: 'id_estudiante',
  as: 'Estudiante'
});

module.exports = {
  sequelize,
  Estudiante,
  Asistencia,
  Usuario
};
