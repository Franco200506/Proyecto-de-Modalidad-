const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { verifyToken } = require('../middlewares/auth');

router.post('/login', usuarioController.login);
router.get('/perfil', verifyToken, usuarioController.getPerfil);

module.exports = router;
