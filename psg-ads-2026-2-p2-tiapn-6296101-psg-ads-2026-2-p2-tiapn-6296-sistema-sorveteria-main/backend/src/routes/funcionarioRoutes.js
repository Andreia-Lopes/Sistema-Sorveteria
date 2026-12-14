
const express = require('express');
const funcionarioController = require('../controllers/funcionarioController');
const verificarToken = require('../middlewares/autenticacaoMiddleware');
const autorizarCargo = require('../middlewares/autorizacaoMiddleware');
const router = express.Router();

router.get('/', verificarToken, autorizarCargo('Gerente'), funcionarioController.listarFuncionarios);

router.get('/:id', verificarToken, autorizarCargo('Gerente'), funcionarioController.buscarFuncionarioPorId);

router.post('/', verificarToken, autorizarCargo('Gerente'), funcionarioController.cadastrarFuncionario);

router.put('/:id', verificarToken, autorizarCargo('Gerente'), funcionarioController.atualizarFuncionario);

module.exports = router;