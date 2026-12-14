const express = require('express');
const controller = require('../controllers/perdaEstoqueController');

const router = express.Router();
router.post('/estoque/perdas', controller.registrarPerda);

module.exports = router;
