const express = require("express");

const clienteController = require("../controllers/clienteController");

const verificarToken = require("../middlewares/autenticacaoMiddleware");

const autorizarCargo = require("../middlewares/autorizacaoMiddleware");

const router = express.Router();

router.get("/", clienteController.listarClientes);

router.get("/:id", clienteController.buscarClientePorId);

router.post("/", clienteController.cadastrarCliente);

// Edição exclusiva para gerentes
router.patch(
  "/:id/telefone",
  verificarToken,
 autorizarCargo("Gerente", "Atendente"),
  clienteController.atualizarTelefone,
);

module.exports = router;
