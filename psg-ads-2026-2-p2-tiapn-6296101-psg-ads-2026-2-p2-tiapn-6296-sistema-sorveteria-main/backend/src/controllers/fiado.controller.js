const fiadoService = require("../services/fiado.service");

async function receberFiado(req, res) {
  try {
    const idVenda = Number(req.params.id);

    const { valor, forma, saldo_esperado } = req.body ?? {};

    const valorTexto = String(valor ?? "")
      .trim()
      .replace(",", ".");

    const saldoTexto = String(saldo_esperado ?? "")
      .trim()
      .replace(",", ".");

    const formasPermitidas = ["PIX", "CARTAO", "DINHEIRO"];

    if (!Number.isSafeInteger(idVenda) || idVenda <= 0) {
      return res.status(400).json({
        mensagem: "Venda inválida.",
      });
    }

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(valorTexto) || Number(valorTexto) <= 0) {
      return res.status(400).json({
        mensagem: "Informe um valor válido.",
      });
    }

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(saldoTexto) || Number(saldoTexto) <= 0) {
      return res.status(400).json({
        mensagem: "Saldo informado inválido.",
      });
    }

    if (!formasPermitidas.includes(forma)) {
      return res.status(400).json({
        mensagem: "Forma de pagamento inválida.",
      });
    }

    const resultado = await fiadoService.receberFiado({
      id_venda: idVenda,
      valor: valorTexto,
      forma,
      saldo_esperado: saldoTexto,
    });

    return res.status(201).json(resultado);
  } catch (erro) {
    if ([400, 404, 409].includes(erro.status)) {
      return res.status(erro.status).json({
        mensagem: erro.message,
      });
    }

    console.error("Erro ao receber fiado:", erro.code);

    return res.status(500).json({
      mensagem: "Erro interno ao registrar pagamento.",
    });
  }
}

module.exports = {
  receberFiado,
};
