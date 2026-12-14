const express = require("express");

const emailController = require("../controllers/email.controller");

const verificarToken = require("../middlewares/autenticacaoMiddleware");

const autorizarCargo = require("../middlewares/autorizacaoMiddleware");

const router = express.Router();

// Envio exclusivo para gerentes
router.post(
  "/relatorio",
  verificarToken,
  autorizarCargo("Gerente"),
  emailController.enviarRelatorio,
);

module.exports = router;
