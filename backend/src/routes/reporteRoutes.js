const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporteController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/porcentajes', verifyToken, isAdmin, reporteController.getReportePorcentajeEstudiantes);

module.exports = router;
