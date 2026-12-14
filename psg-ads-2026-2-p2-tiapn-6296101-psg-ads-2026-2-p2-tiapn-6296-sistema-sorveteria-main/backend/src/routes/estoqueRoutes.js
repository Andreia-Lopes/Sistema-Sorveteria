const express = require('express');
const controller = require('../controllers/estoqueController');
const router = express.Router();

router.get('/insumos', controller.listarInsumos);
router.get('/fornecedores', controller.listarFornecedores);
router.post('/fornecedores', controller.criarFornecedor);
router.post('/insumos', controller.criarInsumo);
router.put('/insumos/:id', controller.atualizarInsumo);
router.delete('/insumos/:id', controller.desativarInsumo);
router.get('/estoque', controller.consultarEstoque);
router.get('/estoque/alertas', controller.consultarAlertas);
router.get('/estoque/movimentacoes', controller.listarMovimentacoes);
router.post('/estoque/entradas', controller.registrarEntrada);

module.exports = router;
