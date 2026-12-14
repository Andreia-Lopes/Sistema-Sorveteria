const express = require('express');
const controller = require('../controllers/produtoController');
const router = express.Router();

router.get('/categorias', controller.listarCategorias);
router.post('/categorias', controller.criarCategoria);
router.get('/:id/composicao', controller.obterComposicao);
router.put('/:id/composicao', controller.atualizarComposicao);
router.get('/', controller.listar);
router.get('/:id', controller.buscar);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.desativar);

module.exports = router;
