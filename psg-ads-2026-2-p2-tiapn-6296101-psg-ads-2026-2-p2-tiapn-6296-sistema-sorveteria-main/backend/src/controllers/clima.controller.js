const climaService = require("../services/clima.service");

async function consultarClima(req, res) {
  try {
    const previsao = await climaService.consultarPrevisao();

    return res.status(200).json(previsao);
  } catch (erro) {
    console.error("Erro ao consultar previsão meteorológica:", erro.message);

    return res.status(503).json({
      mensagem: "A previsão meteorológica está temporariamente indisponível.",
    });
  }
}

module.exports = {
  consultarClima,
};
