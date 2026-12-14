const emailService = require("../services/email.service");

async function enviarRelatorio(req, res) {
  try {
    const { mes } = req.body ?? {};

    // Valida o formato AAAA-MM
    if (typeof mes !== "string" || !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(mes)) {
      return res.status(400).json({
        mensagem: "Informe um mês válido.",
      });
    }

    const mesAtual = new Date()
      .toLocaleDateString("sv-SE", {
        timeZone: "America/Sao_Paulo",
      })
      .slice(0, 7);

    if (mes > mesAtual) {
      return res.status(400).json({
        mensagem: "Não é possível enviar relatórios de meses futuros.",
      });
    }

    const resultado = await emailService.enviarRelatorio(mes);

    return res.status(200).json(resultado);
  } catch (erro) {
    console.error("Erro ao enviar relatório:", erro.message);

    return res.status(erro.status || 500).json({
      mensagem:
        "Não foi possível confirmar o envio do relatório. Verifique o serviço de e-mail.",
    });
  }
}

module.exports = {
  enviarRelatorio,
};
