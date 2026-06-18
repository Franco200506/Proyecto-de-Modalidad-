const { Usuario } = require('../models');
const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Buscar el usuario
    const usuario = await Usuario.findOne({ where: { username } });
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar si está activo
    if (usuario.estado !== 'activo') {
      return res.status(403).json({ error: 'Usuario inactivo. Contacte al administrador.' });
    }

    // Validar contraseña
    const esValido = await usuario.validarPassword(password);
    if (!esValido) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar JWT
    const token = jwt.sign(
      { 
        id: usuario.id, 
        username: usuario.username, 
        rol: usuario.rol,
        nombre_completo: usuario.nombre_completo 
      },
      authConfig.secret,
      { expiresIn: authConfig.expiresIn }
    );

    res.json({
      token,
      usuario: {
        id: usuario.id,
        username: usuario.username,
        nombre_completo: usuario.nombre_completo,
        rol: usuario.rol
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPerfil = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
