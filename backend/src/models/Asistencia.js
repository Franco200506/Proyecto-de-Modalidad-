const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Asistencia = sequelize.define('Asistencia', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_estudiante: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'estudiantes',
      key: 'id'
    }
  },
  carnet: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  fecha_hora: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  tipo: {
    type: DataTypes.ENUM('entrada', 'salida'),
    allowNull: false
  },
  metodo: {
    type: DataTypes.ENUM('qr', 'manual'),
    defaultValue: 'qr'
  },
  estado: {
    type: DataTypes.ENUM('exitoso', 'fallido'),
    defaultValue: 'exitoso'
  }
}, {
  tableName: 'asistencias',
  timestamps: false
});

module.exports = Asistencia;
