const express = require('express');
const controller = require('../controllers/vendaController');
const router = express.Router();

router.get('/', controller.listar);
router.post('/', controller.registrar);
router.get('/:id', controller.buscar);

module.exports = router;
