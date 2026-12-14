const express = require("express");

const fiadoController = require("../controllers/fiado.controller");

const verificarToken = require("../middlewares/autenticacaoMiddleware");

const autorizarCargo = require("../middlewares/autorizacaoMiddleware");

const router = express.Router();

// Exige autenticação
router.use(verificarToken);

// Permite gerente e atendente
router.use(autorizarCargo("Gerente", "Atendente"));

// Registrar pagamento
router.post("/:id/pagamentos", fiadoController.receberFiado);

module.exports = router;
