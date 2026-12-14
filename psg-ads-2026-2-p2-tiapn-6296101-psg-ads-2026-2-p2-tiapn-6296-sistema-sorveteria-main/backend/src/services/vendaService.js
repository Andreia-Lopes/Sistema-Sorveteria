const pool = require('../config/database');

function erroComStatus(mensagem, status = 409) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

function arredondarQuantidade(valor) {
    return Math.round(Number(valor) * 1000) / 1000;
}

function normalizarVenda(venda) {
    if (!venda) return null;
    return {
        ...venda,
        id_venda: Number(venda.id_venda),
        id_funcionario: Number(venda.id_funcionario),
        id_cliente: venda.id_cliente === null ? null : Number(venda.id_cliente),
        quantidade_itens: Number(venda.quantidade_itens || 0),
        total: Number(venda.total || 0),
    };
}

async function listarVendas() {
    const sql = [
        'SELECT v.id_venda, v.id_funcionario, f.nome AS funcionario,',
        '       v.id_cliente, c.nome AS cliente, v.data_hora,',
        '       COUNT(iv.id_item_venda) AS quantidade_itens,',
        '       COALESCE(t.total, 0) AS total,',
        '       MAX(pg.forma) AS forma_pagamento',
        'FROM venda v',
        'INNER JOIN funcionario f ON f.id_funcionario = v.id_funcionario',
        'LEFT JOIN cliente c ON c.id_cliente = v.id_cliente',
        'LEFT JOIN item_venda iv ON iv.id_venda = v.id_venda',
        'LEFT JOIN vw_total_venda t ON t.id_venda = v.id_venda',
        'LEFT JOIN pagamento pg ON pg.id_venda = v.id_venda',
        'GROUP BY v.id_venda, v.id_funcionario, f.nome, v.id_cliente,',
        '         c.nome, v.data_hora, t.total',
        'ORDER BY v.data_hora DESC, v.id_venda DESC',
    ].join('\n');
    const [vendas] = await pool.execute(sql);
    return vendas.map(normalizarVenda);
}

async function buscarVenda(id) {
    const sqlVenda = [
        'SELECT v.id_venda, v.id_funcionario, f.nome AS funcionario,',
        '       v.id_cliente, c.nome AS cliente, v.data_hora,',
        '       COALESCE(t.total, 0) AS total',
        'FROM venda v',
        'INNER JOIN funcionario f ON f.id_funcionario = v.id_funcionario',
        'LEFT JOIN cliente c ON c.id_cliente = v.id_cliente',
        'LEFT JOIN vw_total_venda t ON t.id_venda = v.id_venda',
        'WHERE v.id_venda = ?',
    ].join('\n');
    const [vendas] = await pool.execute(sqlVenda, [id]);
    if (vendas.length === 0) return null;

    const sqlItens = [
        'SELECT iv.id_item_venda, iv.id_produto, p.nome AS produto,',
        '       iv.quantidade, iv.preco_unitario, iv.unidade_venda,',
        '       ROUND(iv.quantidade * iv.preco_unitario, 2) AS subtotal',
        'FROM item_venda iv',
        'INNER JOIN produto p ON p.id_produto = iv.id_produto',
        'WHERE iv.id_venda = ?',
        'ORDER BY iv.id_item_venda',
    ].join('\n');
    const [itens] = await pool.execute(sqlItens, [id]);

    const venda = normalizarVenda(vendas[0]);
    venda.itens = itens.map((item) => ({
        ...item,
        id_item_venda: Number(item.id_item_venda),
        id_produto: Number(item.id_produto),
        quantidade: Number(item.quantidade),
        preco_unitario: Number(item.preco_unitario),
        subtotal: Number(item.subtotal),
    }));
    return venda;
}

async function listarLotesValidos(conexao, idInsumo) {
    const sql = [
        'SELECT l.id_lote_estoque, l.validade',
        'FROM lote_estoque l',
        'WHERE l.id_insumo = ?',
        '  AND (l.validade IS NULL OR l.validade >= CURRENT_DATE)',
        'ORDER BY CASE WHEN l.validade IS NULL THEN 1 ELSE 0 END,',
        '         l.validade ASC, l.id_lote_estoque ASC',
        'FOR UPDATE',
    ].join('\n');
    const [lotes] = await conexao.execute(sql, [idInsumo]);
    return lotes;
}

async function saldoAtualDoLote(conexao, idLote) {
    const [movimentacoes] = await conexao.execute(
        'SELECT quantidade FROM movimentacao_estoque WHERE id_lote_estoque = ? FOR UPDATE',
        [idLote]
    );
    return movimentacoes.reduce(
        (saldo, movimentacao) => saldo + Number(movimentacao.quantidade),
        0
    );
}

async function baixarInsumo(conexao, dados) {
    const lotes = await listarLotesValidos(conexao, dados.id_insumo);
    let restante = arredondarQuantidade(dados.quantidade);

    for (const lote of lotes) {
        const saldo = Math.max(0, arredondarQuantidade(
            await saldoAtualDoLote(conexao, lote.id_lote_estoque)
        ));
        if (saldo <= 0) continue;

        const quantidadeUsada = Math.min(saldo, restante);
        if (quantidadeUsada <= 0) continue;

        const sql = [
            'INSERT INTO movimentacao_estoque',
            '    (id_lote_estoque, id_funcionario, id_item_venda, tipo, quantidade, motivo)',
            "VALUES (?, ?, ?, 'VENDA', ?, ?)",
        ].join('\n');
        await conexao.execute(sql, [
            lote.id_lote_estoque,
            dados.id_funcionario,
            dados.id_item_venda,
            -quantidadeUsada,
            'Baixa automática por venda',
        ]);

        restante = arredondarQuantidade(restante - quantidadeUsada);
        if (restante <= 0) break;
    }

    if (restante > 0) {
        throw erroComStatus(
            'Estoque insuficiente do insumo ' + dados.nome_insumo + '.',
            409
        );
    }
}

async function registrarVenda(dados) {
    const conexao = await pool.getConnection();
    let idVenda;
    let totalCentavos = 0;

    try {
        await conexao.beginTransaction();

        const [resultadoVenda] = await conexao.execute(
          `INSERT INTO venda (
        id_funcionario,
        id_cliente,
        vencimento
    ) VALUES (?, ?, ?)`,
          [dados.id_funcionario, dados.id_cliente, dados.vencimento ?? null],
        );

        idVenda = resultadoVenda.insertId;

        const itensOrdenados = [...dados.itens].sort(
            (a, b) => a.id_produto - b.id_produto
        );

        for (const item of itensOrdenados) {
            const sqlProduto = [
                'SELECT id_produto, nome, modalidade, preco',
                'FROM produto',
                'WHERE id_produto = ? AND ativo = TRUE',
                'FOR UPDATE',
            ].join('\n');
            const [produtos] = await conexao.execute(sqlProduto, [item.id_produto]);
            if (produtos.length === 0) {
                throw erroComStatus(
                    'Produto ' + item.id_produto + ' não encontrado ou inativo.',
                    400
                );
            }

            const produto = produtos[0];
            if (item.unidade_venda && item.unidade_venda !== produto.modalidade) {
                throw erroComStatus(
                    'A unidade informada não corresponde ao produto ' + produto.nome + '.',
                    400
                );
            }

            const sqlComposicao = [
                'SELECT cp.id_insumo, cp.quantidade, i.nome AS nome_insumo, i.ativo',
                'FROM composicao_produto cp',
                'INNER JOIN insumo i ON i.id_insumo = cp.id_insumo',
                'WHERE cp.id_produto = ?',
                'ORDER BY cp.id_insumo',
                'FOR UPDATE',
            ].join('\n');
            const [composicao] = await conexao.execute(
                sqlComposicao,
                [produto.id_produto]
            );

            if (composicao.length === 0) {
                throw erroComStatus(
                    'O produto ' + produto.nome + ' ainda não tem ficha técnica.',
                    409
                );
            }
            if (composicao.some((insumo) => !insumo.ativo)) {
                throw erroComStatus(
                    'A ficha técnica de ' + produto.nome + ' contém insumo inativo.',
                    409
                );
            }

            const sqlItem = [
                'INSERT INTO item_venda',
                '    (id_venda, id_produto, quantidade, preco_unitario, unidade_venda)',
                'VALUES (?, ?, ?, ?, ?)',
            ].join('\n');
            const [resultadoItem] = await conexao.execute(sqlItem, [
                idVenda,
                produto.id_produto,
                item.quantidade,
                produto.preco,
                produto.modalidade,
            ]);
            totalCentavos += Math.round(Number(item.quantidade) * Number(produto.preco) * 100);

            for (const insumo of composicao) {
                const quantidadeNecessaria = arredondarQuantidade(
                    Number(item.quantidade) * Number(insumo.quantidade)
                );
                await baixarInsumo(conexao, {
                    id_insumo: Number(insumo.id_insumo),
                    id_funcionario: dados.id_funcionario,
                    id_item_venda: resultadoItem.insertId,
                    quantidade: quantidadeNecessaria,
                    nome_insumo: insumo.nome_insumo,
                });
            }
        }

        if (dados.forma_pagamento !== 'FIADO') {
            const [caixas] = await conexao.execute(
                'SELECT id_caixa FROM caixa WHERE fechado_em IS NULL ORDER BY aberto_em DESC, id_caixa DESC LIMIT 1 FOR UPDATE'
            );
            if (caixas.length === 0) {
                throw erroComStatus('Não há caixa aberto. Abra o caixa antes de registrar uma venda paga.', 409);
            }
            await conexao.execute(
                'INSERT INTO pagamento (id_venda, id_caixa, valor, forma) VALUES (?, ?, ?, ?)',
                [idVenda, caixas[0].id_caixa, totalCentavos / 100, dados.forma_pagamento]
            );
        }

        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }

    return buscarVenda(idVenda);
}

module.exports = {
    listarVendas,
    buscarVenda,
    registrarVenda,
};
