const express = require('express');
const router = express.Router();
const estudianteController = require('../controllers/estudianteController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/', verifyToken, verifyToken, estudianteController.getAll);
router.get('/estadisticas/dashboard', verifyToken, estudianteController.getEstadisticas);
router.get('/:id', verifyToken, estudianteController.getById);
router.get('/carnet/:carnet', verifyToken, estudianteController.getByCarnet);
router.post('/', verifyToken, isAdmin, estudianteController.create);
router.put('/:id', verifyToken, isAdmin, estudianteController.update);
router.delete('/:id', verifyToken, isAdmin, estudianteController.delete);

module.exports = router;
