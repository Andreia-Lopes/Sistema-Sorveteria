const pool = require("../config/database");

function criarErro(mensagem, status = 400) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

// Converte valores monetários para centavos
function centavos(valor) {
  return Math.round(Number(valor) * 100);
}

// Registra pagamento parcial ou integral
async function receberFiado(dados) {
  const { id_venda, valor, forma, saldo_esperado } = dados;

  const conexao = await pool.getConnection();

  try {
    await conexao.beginTransaction();

    // Bloqueia a venda durante o pagamento
    const [vendas] = await conexao.execute(
      `
      SELECT id_venda, id_cliente
      FROM venda
      WHERE id_venda = ?
      FOR UPDATE
      `,
      [id_venda]
    );

    if (vendas.length === 0) {
      throw criarErro("Venda não encontrada.", 404);
    }

    if (!vendas[0].id_cliente) {
      throw criarErro("Venda sem cliente vinculado.");
    }

    // Consulta o saldo atualizado da dívida
    const [pendencias] = await conexao.execute(
      `
      SELECT
        id_venda,
        total,
        recebido,
        saldo
      FROM vw_saldo_venda
      WHERE id_venda = ?
      `,
      [id_venda]
    );

    if (
      pendencias.length === 0 ||
      centavos(pendencias[0].saldo) <= 0
    ) {
      throw criarErro("Esta dívida já foi quitada.", 409);
    }

    const saldoAtual = centavos(pendencias[0].saldo);
    const valorPago = centavos(valor);

    // Evita pagamentos sobre um saldo desatualizado
    if (centavos(saldo_esperado) !== saldoAtual) {
      throw criarErro(
        "O saldo desta dívida foi atualizado. Atualize o painel.",
        409
      );
    }

    if (valorPago > saldoAtual) {
      throw criarErro(
        "O pagamento não pode ultrapassar o saldo pendente."
      );
    }

    // Verifica se existe caixa aberto
    const [caixas] = await conexao.execute(
      `
      SELECT id_caixa
      FROM caixa
      WHERE fechado_em IS NULL
      ORDER BY aberto_em DESC, id_caixa DESC
      LIMIT 1
      FOR UPDATE
      `
    );

    if (caixas.length === 0) {
      throw criarErro(
        "Abra o caixa antes de receber um pagamento.",
        409
      );
    }

    // Registra o pagamento na venda original
    const [resultado] = await conexao.execute(
      `
      INSERT INTO pagamento (
        id_venda,
        id_caixa,
        valor,
        forma
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        id_venda,
        caixas[0].id_caixa,
        (valorPago / 100).toFixed(2),
        forma,
      ]
    );

    const saldoRestante = (saldoAtual - valorPago) / 100;

    await conexao.commit();

    return {
      id_pagamento: resultado.insertId,
      id_venda,
      valor_pago: valorPago / 100,
      saldo_restante: saldoRestante,
      quitado: saldoRestante === 0,
      mensagem:
        saldoRestante === 0
          ? "Dívida quitada com sucesso."
          : "Pagamento parcial registrado com sucesso.",
    };
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

module.exports = {
  receberFiado,
};