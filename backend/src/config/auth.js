require('dotenv').config();

module.exports = {
  secret: process.env.JWT_SECRET || 'secreto_super_seguro_asistencia_qr_2026',
  expiresIn: process.env.JWT_EXPIRES_IN || '24h'
};
