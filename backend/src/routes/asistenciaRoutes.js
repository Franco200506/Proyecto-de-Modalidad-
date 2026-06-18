const express = require('express');
const router = express.Router();
const asistenciaController = require('../controllers/asistenciaController');
const { verifyToken } = require('../middlewares/auth');

router.post('/registrar', verifyToken, asistenciaController.registrar);
router.get('/historial/:carnet', verifyToken, asistenciaController.getHistorial);
router.get('/reportes/general', verifyToken, asistenciaController.getReporteGeneral);

module.exports = router;
