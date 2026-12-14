const pool = require("../config/database");

// Consulta o resumo financeiro de um determinado período
async function consultarResumo(inicio, fim) {
  // 1. Faturamento e quantidade de vendas
  const [vendas] = await pool.execute(
    `
        SELECT
            COUNT(v.id_venda) AS quantidade,
            COALESCE(SUM(t.total), 0) AS faturamento,
            COALESCE(ROUND(AVG(t.total), 2), 0) AS ticket_medio
        FROM venda v
        INNER JOIN vw_total_venda t
            ON v.id_venda = t.id_venda
        WHERE v.data_hora >= ?
          AND v.data_hora < ?
    `,
    [inicio, fim],
  );

  // 2. Recebimentos por forma de pagamento
  const [pagamentos] = await pool.execute(
    `
        SELECT
            COALESCE(SUM(
                CASE WHEN forma = 'PIX' THEN valor ELSE 0 END
            ), 0) AS pix,

            COALESCE(SUM(
                CASE WHEN forma = 'CARTAO' THEN valor ELSE 0 END
            ), 0) AS cartao,

            COALESCE(SUM(
                CASE WHEN forma = 'DINHEIRO' THEN valor ELSE 0 END
            ), 0) AS dinheiro,

            COALESCE(SUM(valor), 0) AS total_recebido

        FROM pagamento
        WHERE data_hora >= ?
          AND data_hora < ?
    `,
    [inicio, fim],
  );

  // 3. Despesas do período
  const [despesas] = await pool.execute(
    `
        SELECT
            COALESCE(SUM(valor), 0) AS total_despesas
        FROM despesa
        WHERE data_hora >= ?
          AND data_hora < ?
    `,
    [inicio, fim],
  );

  // 4. Conversão dos valores retornados pelo MySQL
  const totalRecebido = Number(pagamentos[0].total_recebido);
  const totalDespesas = Number(despesas[0].total_despesas);

  // Cálculo em centavos para evitar imprecisões decimais
  const saldo =
    (Math.round(totalRecebido * 100) - Math.round(totalDespesas * 100)) / 100;

  // 5. Retorno das informações consolidadas
  return {
    periodo: { inicio, fim },

    quantidade_vendas: Number(vendas[0].quantidade),
    faturamento: Number(vendas[0].faturamento),
    ticket_medio: Number(vendas[0].ticket_medio),

    pagamentos: {
      pix: Number(pagamentos[0].pix),
      cartao: Number(pagamentos[0].cartao),
      dinheiro: Number(pagamentos[0].dinheiro),
    },

    total_recebido: totalRecebido,
    total_despesas: totalDespesas,
    saldo: saldo,
  };
}

async function consultarCustos(inicio, fim) {
  // 1. Custo dos produtos vendidos
  const [custos] = await pool.execute(
    `
        SELECT COALESCE(ROUND(SUM(c.custo), 2), 0) AS custo_vendas
        FROM vw_custo_venda c
        INNER JOIN venda v
            ON c.id_venda = v.id_venda
        WHERE v.data_hora >= ?
          AND v.data_hora < ?
    `,
    [inicio, fim],
  );

  // 2. Valor dos insumos perdidos ou descartados
  const [perdas] = await pool.execute(
    `
        SELECT COALESCE(
            ROUND(SUM(-m.quantidade * l.custo_unitario), 2), 0
        ) AS total_perdas
        FROM movimentacao_estoque m
        INNER JOIN lote_estoque l
            ON m.id_lote_estoque = l.id_lote_estoque
        WHERE m.tipo = 'PERDA'
          AND m.data_hora >= ?
          AND m.data_hora < ?
    `,
    [inicio, fim],
  );

  // 3. Separação entre compras e despesas operacionais
  const [despesas] = await pool.execute(
    `
        SELECT
            COALESCE(SUM(
                CASE
                    WHEN c.nome = 'Compra de estoque'
                      OR d.id_fornecimento IS NOT NULL
                    THEN d.valor
                    ELSE 0
                END
            ), 0) AS compras_estoque,

            COALESCE(SUM(
                CASE
                    WHEN c.nome <> 'Compra de estoque'
                     AND d.id_fornecimento IS NULL
                    THEN d.valor
                    ELSE 0
                END
            ), 0) AS despesas_operacionais

        FROM despesa d
        INNER JOIN categoria_despesa c
            ON d.id_categoria_despesa = c.id_categoria_despesa
        WHERE d.data_hora >= ?
          AND d.data_hora < ?
    `,
    [inicio, fim],
  );

  // 4. Retorno das informações
  return {
    custo_vendas: Number(custos[0].custo_vendas),
    perdas: Number(perdas[0].total_perdas),
    compras_estoque: Number(despesas[0].compras_estoque),
    despesas_operacionais: Number(despesas[0].despesas_operacionais),
  };
}

async function consultarFiados() {
  const [fiados] = await pool.execute(`
        SELECT
            s.id_venda,
            c.id_cliente,
           c.nome AS cliente,
c.telefone,
v.data_hora,
DATE_FORMAT(
    v.vencimento,
    '%Y-%m-%dT%H:%i:%s'
) AS vencimento,
s.total,
            s.recebido,
            s.saldo
        FROM vw_saldo_venda s

        INNER JOIN cliente c
            ON s.id_cliente = c.id_cliente

        INNER JOIN venda v
            ON s.id_venda = v.id_venda

        WHERE s.saldo > 0
        ORDER BY v.data_hora ASC
    `);

  // Converte os valores monetários
  const pendencias = fiados.map((fiado) => ({
    ...fiado,
    total: Number(fiado.total),
    recebido: Number(fiado.recebido),
    saldo: Number(fiado.saldo),
  }));

  // Soma todas as dívidas pendentes em centavos
  const totalPendente =
    pendencias.reduce(
      (total, fiado) => total + Math.round(fiado.saldo * 100),
      0,
    ) / 100;

  return {
    quantidade_pendencias: pendencias.length,
    total_pendente: totalPendente,
    pendencias,
  };
}

async function apurarResultado(inicio, fim) {
  const resumo = await consultarResumo(inicio, fim);
  const custos = await consultarCustos(inicio, fim);

  // X: Receita das vendas
  const x = Math.round(resumo.faturamento * 100);

  // Y: Custos dos produtos vendidos e perdas
  const y =
    Math.round(custos.custo_vendas * 100) + Math.round(custos.perdas * 100);

  // Z: Despesas operacionais
  const z = Math.round(custos.despesas_operacionais * 100);

  // Resultado financeiro
  const lucroLiquido = (x - (y + z)) / 100;

  // Classificação do resultado
  let situacao;

  if (lucroLiquido > 0) {
    situacao = "LUCRO";
  } else if (lucroLiquido < 0) {
    situacao = "PREJUIZO";
  } else {
    situacao = "EQUILIBRIO";
  }

  return {
    ...resumo,
    ...custos,

    total_custos: y / 100,
    total_gastos: (y + z) / 100,
    lucro_liquido: lucroLiquido,
    situacao,
  };
}
async function consultarCategoriasDespesas() {
  const [categorias] = await pool.execute(`
        SELECT id_categoria_despesa, nome
        FROM categoria_despesa
        ORDER BY nome
    `);

  return categorias;
}
async function consultarDespesas(inicio, fim) {
  const [despesas] = await pool.execute(
    `
        SELECT
            d.id_despesa,
            d.descricao,
            d.valor,
            d.forma,
            d.data_hora,
            c.id_categoria_despesa,
            c.nome AS categoria,
            f.nome AS funcionario

        FROM despesa d

        INNER JOIN categoria_despesa c
            ON d.id_categoria_despesa = c.id_categoria_despesa

        INNER JOIN funcionario f
            ON d.id_funcionario = f.id_funcionario

        WHERE d.data_hora >= ?
          AND d.data_hora < ?

        ORDER BY d.data_hora DESC
    `,
    [inicio, fim],
  );

  return despesas.map((despesa) => ({
    ...despesa,
    valor: Number(despesa.valor),
  }));
}
async function registrarDespesa(dados) {
  const { id_categoria_despesa, id_funcionario, descricao, valor, forma } =
    dados;

  const descricaoLimpa = String(descricao ?? "").trim();
  const valorTexto = String(valor ?? "").replace(",", ".");
  const valorNumerico = Number(valorTexto);

  const formasPermitidas = ["PIX", "CARTAO", "DINHEIRO"];

  // Validação dos dados
  if (
    !descricaoLimpa ||
    descricaoLimpa.length > 255 ||
    !/^\d{1,10}(\.\d{1,2})?$/.test(valorTexto) ||
    valorNumerico <= 0 ||
    !Number.isInteger(Number(id_categoria_despesa)) ||
    Number(id_categoria_despesa) <= 0 ||
    !Number.isInteger(Number(id_funcionario)) ||
    Number(id_funcionario) <= 0 ||
    !formasPermitidas.includes(forma)
  ) {
    const erro = new Error("Dados da despesa inválidos.");
    erro.status = 400;
    throw erro;
  }

  // Registra a despesa no banco
  const [resultado] = await pool.execute(
    `
        INSERT INTO despesa (
            id_categoria_despesa,
            id_funcionario,
            descricao,
            valor,
            forma
        )
        VALUES (?, ?, ?, ?, ?)
    `,
    [id_categoria_despesa, id_funcionario, descricaoLimpa, valorTexto, forma],
  );

  return {
    id_despesa: resultado.insertId,
    mensagem: "Despesa registrada com sucesso.",
  };
}













module.exports = {
  consultarResumo,
  consultarCustos,
  consultarFiados,
  apurarResultado,
  consultarCategoriasDespesas,
  consultarDespesas,
  registrarDespesa,
};
