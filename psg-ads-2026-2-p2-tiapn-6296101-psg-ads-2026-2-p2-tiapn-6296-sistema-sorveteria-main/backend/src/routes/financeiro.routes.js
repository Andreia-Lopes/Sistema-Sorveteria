const express = require("express");

const router = express.Router();

const financeiroController = require("../controllers/financeiro.controller");

const verificarToken = require("../middlewares/autenticacaoMiddleware");

const autorizarCargo = require("../middlewares/autorizacaoMiddleware");

// Exige autenticação
router.use(verificarToken);

// Indicadores do painel
router.get("/painel", financeiroController.painel);

// Consulta de fiados
router.get(
  "/fiados",
  autorizarCargo("Gerente", "Atendente"),
  financeiroController.fiados,
);

// A partir daqui, acesso exclusivo do gerente
router.use(autorizarCargo("Gerente"));

router.get("/resumo", financeiroController.resumo);

router.get("/categorias-despesas", financeiroController.categoriasDespesas);

router.get("/despesas", financeiroController.despesas);

router.post("/despesas", financeiroController.criarDespesa);

module.exports = router;
