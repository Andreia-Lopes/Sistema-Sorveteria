const express = require("express");

const climaController = require("../controllers/clima.controller");

const verificarToken = require("../middlewares/autenticacaoMiddleware");

const autorizarCargo = require("../middlewares/autorizacaoMiddleware");

const router = express.Router();

// Acesso exclusivo do gerente
router.get(
  "/",
  verificarToken,
  autorizarCargo("Gerente"),
  climaController.consultarClima,
);

module.exports = router;
