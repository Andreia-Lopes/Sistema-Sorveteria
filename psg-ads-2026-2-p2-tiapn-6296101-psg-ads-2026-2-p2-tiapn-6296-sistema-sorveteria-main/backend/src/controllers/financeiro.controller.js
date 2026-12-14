const financeiroService = require("../services/financeiro.service");

// Validação do formato das datas
function dataValida(data) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const dataConvertida = new Date(data);

  return (
    !isNaN(dataConvertida.getTime()) &&
    dataConvertida.toISOString().slice(0, 10) === data
  );
}

// Validação do período solicitado
function periodoValido(inicio, fim) {
  return dataValida(inicio) && dataValida(fim) && inicio < fim;
}

// Tratamento de erros
function tratarErro(res, erro) {
  if (erro.status === 400) {
    return res.status(400).json({
      mensagem: erro.message,
    });
  }

  if (erro.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({
      mensagem: "Categoria ou funcionário inexistente.",
    });
  }

  console.error(erro);

  return res.status(500).json({
    mensagem: "Erro interno no servidor.",
  });
}

// Resumo financeiro completo
async function resumo(req, res) {
  try {
    const { inicio, fim } = req.query;

    if (!periodoValido(inicio, fim)) {
      return res.status(400).json({
        mensagem: "Período inválido.",
      });
    }

    const resultado = await financeiroService.apurarResultado(inicio, fim);

    return res.status(200).json(resultado);
  } catch (erro) {
    return tratarErro(res, erro);
  }
}

// Consulta de fiados
async function fiados(req, res) {
  try {
    const resultado = await financeiroService.consultarFiados();

    return res.status(200).json(resultado);
  } catch (erro) {
    return tratarErro(res, erro);
  }
}

// Consulta de categorias
async function categoriasDespesas(req, res) {
  try {
    const resultado = await financeiroService.consultarCategoriasDespesas();

    return res.status(200).json(resultado);
  } catch (erro) {
    return tratarErro(res, erro);
  }
}

// Consulta de despesas
async function despesas(req, res) {
  try {
    const { inicio, fim } = req.query;

    if (!periodoValido(inicio, fim)) {
      return res.status(400).json({
        mensagem: "Período inválido.",
      });
    }

    const resultado = await financeiroService.consultarDespesas(inicio, fim);

    return res.status(200).json(resultado);
  } catch (erro) {
    return tratarErro(res, erro);
  }
}

// Cadastro de despesas
async function criarDespesa(req, res) {
  try {
    const resultado = await financeiroService.registrarDespesa(req.body ?? {});

    return res.status(201).json(resultado);
  } catch (erro) {
    return tratarErro(res, erro);
  }
}

// Indicadores disponíveis para funcionários autenticados
async function painel(req, res) {
  try {
    const { inicio, fim } = req.query;

    if (!periodoValido(inicio, fim)) {
      return res.status(400).json({
        mensagem: "Período inválido.",
      });
    }

    const resultado = await financeiroService.consultarResumo(
      inicio,
      fim
    );

    return res.status(200).json({
      quantidade_vendas: resultado.quantidade_vendas,
      faturamento: resultado.faturamento,
    });

  } catch (erro) {
    return tratarErro(res, erro);
  }
}

module.exports = {
  painel,
  resumo,
  fiados,
  categoriasDespesas,
  despesas,
  criarDespesa,
};
