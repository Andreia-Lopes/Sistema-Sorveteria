const pool = require('../config/database');

function erroComStatus(mensagem, status = 404) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

function normalizarInsumo(insumo) {
    return {
        ...insumo,
        id_insumo: Number(insumo.id_insumo),
        quantidade_referencia: Number(insumo.quantidade_referencia),
        percentual_alerta: Number(insumo.percentual_alerta),
        disponivel: Number(insumo.disponivel ?? 0),
        ativo: Boolean(insumo.ativo),
    };
}

async function buscarInsumo(id) {
    const sql = [
        'SELECT i.id_insumo, i.nome, i.unidade, i.quantidade_referencia,',
        '       i.percentual_alerta, i.ativo,',
        '       COALESCE((SELECT SUM(m.quantidade) FROM lote_estoque l',
        '         JOIN movimentacao_estoque m ON m.id_lote_estoque = l.id_lote_estoque',
        '         WHERE l.id_insumo = i.id_insumo',
        '           AND (l.validade IS NULL OR l.validade >= CURRENT_DATE())), 0) AS disponivel',
        'FROM insumo i WHERE i.id_insumo = ?',
    ].join('\n');
    const [insumos] = await pool.execute(sql, [id]);
    return insumos[0] ? normalizarInsumo(insumos[0]) : null;
}

async function listarFornecedores() {
    const [fornecedores] = await pool.execute(
        'SELECT id_fornecedor, nome, telefone FROM fornecedor ORDER BY nome'
    );
    return fornecedores.map((fornecedor) => ({
        ...fornecedor,
        id_fornecedor: Number(fornecedor.id_fornecedor),
    }));
}

async function criarFornecedor(dados) {
    const [resultado] = await pool.execute(
        'INSERT INTO fornecedor (nome, telefone) VALUES (?, ?)',
        [dados.nome, dados.telefone || null]
    );
    return {
        id_fornecedor: Number(resultado.insertId),
        nome: dados.nome,
        telefone: dados.telefone || null,
    };
}

async function listarInsumos() {
    const sql = [
        'SELECT i.id_insumo, i.nome, i.unidade, i.quantidade_referencia,',
        '       i.percentual_alerta, i.ativo,',
        '       COALESCE((SELECT SUM(m.quantidade) FROM lote_estoque l',
        '         JOIN movimentacao_estoque m ON m.id_lote_estoque = l.id_lote_estoque',
        '         WHERE l.id_insumo = i.id_insumo',
        '           AND (l.validade IS NULL OR l.validade >= CURRENT_DATE())), 0) AS disponivel',
        'FROM insumo i ORDER BY i.nome, i.id_insumo',
    ].join('\n');
    const [insumos] = await pool.execute(sql);
    return insumos.map(normalizarInsumo);
}

async function criarInsumo(dados) {
    const sql = [
        'INSERT INTO insumo',
        '    (nome, unidade, quantidade_referencia, percentual_alerta, ativo)',
        'VALUES (?, ?, ?, ?, ?)',
        'ON DUPLICATE KEY UPDATE',
        '    id_insumo = LAST_INSERT_ID(id_insumo),',
        '    ativo = TRUE',
    ].join('\n');
    const [resultado] = await pool.execute(sql, [
        dados.nome,
        dados.unidade,
        dados.quantidade_referencia,
        dados.percentual_alerta,
        dados.ativo,
    ]);
    // A chave única composta identifica o cadastro completo. Se ele já existir,
    // reaproveita o ID e reativa o registro sem apagar seus vínculos históricos.
    return buscarInsumo(resultado.insertId);
}

async function atualizarInsumo(id, dados) {
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [registro] = await conexao.execute(
            'SELECT id_insumo FROM insumo WHERE id_insumo = ? FOR UPDATE', [id]
        );
        if (!registro.length) throw erroComStatus('Insumo não encontrado.');

        // Indisponibilizar só muda o estado. Os demais campos e o saldo ficam preservados.
        if (!dados.ativo) {
            await conexao.execute('UPDATE insumo SET ativo = FALSE WHERE id_insumo = ?', [id]);
        } else {
            const [lotes] = await conexao.execute(
                `SELECT id_lote_estoque, validade
                   FROM lote_estoque
                  WHERE id_insumo = ?
                    AND (validade IS NULL OR validade >= CURRENT_DATE())
                  ORDER BY CASE WHEN validade IS NULL THEN 1 ELSE 0 END,
                           validade ASC, id_lote_estoque ASC
                  FOR UPDATE`, [id]
            );

            const saldos = [];
            for (const lote of lotes) {
                const [movimentacoes] = await conexao.execute(
                    'SELECT quantidade FROM movimentacao_estoque WHERE id_lote_estoque = ? FOR UPDATE',
                    [lote.id_lote_estoque]
                );
                const saldo = Math.round(movimentacoes.reduce(
                    (total, movimento) => total + Number(movimento.quantidade), 0
                ) * 1000) / 1000;
                saldos.push({ id_lote_estoque: lote.id_lote_estoque, saldo: Math.max(0, saldo) });
            }

            const atual = Math.round(saldos.reduce((total, lote) => total + lote.saldo, 0) * 1000) / 1000;
            const alvo = Math.round(Number(dados.quantidade_disponivel) * 1000) / 1000;
            const diferenca = Math.round((alvo - atual) * 1000) / 1000;

            if (diferenca !== 0) {
                if (!dados.id_funcionario) throw erroComStatus('Entre novamente no sistema para registrar o ajuste.', 401);
                if (!dados.motivo || !String(dados.motivo).trim()) throw erroComStatus('Informe o motivo do ajuste.', 400);
                if (diferenca > 0 && saldos.length === 0) {
                    throw erroComStatus('Este insumo ainda não tem lote. Use Registrar entrada para criar o primeiro lote.', 409);
                }

                const inserirAjuste = async (idLote, quantidade) => conexao.execute(
                    `INSERT INTO movimentacao_estoque
                       (id_lote_estoque, id_funcionario, id_item_venda, tipo, quantidade, motivo)
                     VALUES (?, ?, NULL, 'AJUSTE', ?, ?)`,
                    [idLote, dados.id_funcionario, quantidade, String(dados.motivo).trim().slice(0, 255)]
                );

                if (diferenca > 0) {
                    await inserirAjuste(saldos[0].id_lote_estoque, diferenca);
                } else {
                    let restante = Math.abs(diferenca);
                    for (const lote of saldos) {
                        if (restante <= 0) break;
                        const retirada = Math.min(lote.saldo, restante);
                        if (retirada > 0) {
                            await inserirAjuste(lote.id_lote_estoque, -retirada);
                            restante = Math.round((restante - retirada) * 1000) / 1000;
                        }
                    }
                    if (restante > 0) throw erroComStatus('Não foi possível ajustar para esse saldo.', 409);
                }
            }

            await conexao.execute(
                `UPDATE insumo
                    SET nome = ?, unidade = ?, quantidade_referencia = ?,
                        percentual_alerta = ?, ativo = TRUE
                  WHERE id_insumo = ?`,
                [dados.nome, dados.unidade, dados.quantidade_referencia,
                 dados.percentual_alerta, id]
            );
        }

        await conexao.commit();
        return buscarInsumo(id);
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

async function desativarInsumo(id) {
    const [resultado] = await pool.execute(
        'UPDATE insumo SET ativo = FALSE WHERE id_insumo = ?',
        [id]
    );
    if (resultado.affectedRows === 0) {
        throw erroComStatus('Insumo não encontrado.');
    }
}

async function consultarEstoque() {
    const sql = [
        'SELECT e.id_insumo, e.nome, e.unidade, e.quantidade_referencia,',
        '       e.percentual_alerta, e.disponivel',
        'FROM vw_estoque e',
        'INNER JOIN insumo i ON i.id_insumo = e.id_insumo',
        'WHERE i.ativo = TRUE',
        'ORDER BY e.nome',
    ].join('\n');
    const [linhas] = await pool.execute(sql);
    return linhas.map((linha) => ({
        ...linha,
        id_insumo: Number(linha.id_insumo),
        quantidade_referencia: Number(linha.quantidade_referencia),
        percentual_alerta: Number(linha.percentual_alerta),
        disponivel: Number(linha.disponivel),
    }));
}

async function consultarAlertas() {
    const sql = [
        'SELECT a.id_insumo, a.nome, a.unidade, a.quantidade_referencia,',
        '       a.percentual_alerta, a.disponivel',
        'FROM vw_alerta_estoque a',
        'INNER JOIN insumo i ON i.id_insumo = a.id_insumo',
        'WHERE i.ativo = TRUE',
        'ORDER BY a.disponivel ASC, a.nome',
    ].join('\n');
    const [linhas] = await pool.execute(sql);
    return linhas.map((linha) => ({
        ...linha,
        id_insumo: Number(linha.id_insumo),
        quantidade_referencia: Number(linha.quantidade_referencia),
        percentual_alerta: Number(linha.percentual_alerta),
        disponivel: Number(linha.disponivel),
    }));
}

async function listarMovimentacoes() {
    const sql = [
        'SELECT m.id_movimentacao_estoque, m.tipo, m.quantidade, m.motivo,',
        '       m.data_hora, m.id_item_venda, l.id_lote_estoque, l.validade,',
        '       l.custo_unitario, i.id_insumo, i.nome AS insumo, i.unidade,',
        '       f.id_funcionario, f.nome AS funcionario',
        'FROM movimentacao_estoque m',
        'INNER JOIN lote_estoque l ON l.id_lote_estoque = m.id_lote_estoque',
        'INNER JOIN insumo i ON i.id_insumo = l.id_insumo',
        'INNER JOIN funcionario f ON f.id_funcionario = m.id_funcionario',
        'ORDER BY m.data_hora DESC, m.id_movimentacao_estoque DESC',
    ].join('\n');
    const [linhas] = await pool.execute(sql);
    return linhas.map((linha) => ({
        ...linha,
        id_movimentacao_estoque: Number(linha.id_movimentacao_estoque),
        id_lote_estoque: Number(linha.id_lote_estoque),
        id_insumo: Number(linha.id_insumo),
        id_funcionario: Number(linha.id_funcionario),
        quantidade: Number(linha.quantidade),
        custo_unitario: Number(linha.custo_unitario),
        id_item_venda: linha.id_item_venda === null
            ? null
            : Number(linha.id_item_venda),
    }));
}

async function registrarEntrada(dados) {
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();

        const [fornecimento] = await conexao.execute(
            'INSERT INTO fornecimento (id_fornecedor, id_funcionario) VALUES (?, ?)',
            [dados.id_fornecedor, dados.id_funcionario]
        );

        const sqlLote = [
            'INSERT INTO lote_estoque',
            '    (id_fornecimento, id_insumo, validade, custo_unitario)',
            'VALUES (?, ?, ?, ?)',
        ].join('\n');
        const [lote] = await conexao.execute(sqlLote, [
            fornecimento.insertId,
            dados.id_insumo,
            dados.validade,
            dados.custo_unitario,
        ]);

        const sqlMovimentacao = [
            'INSERT INTO movimentacao_estoque',
            '    (id_lote_estoque, id_funcionario, id_item_venda, tipo, quantidade, motivo)',
            "VALUES (?, ?, NULL, 'ENTRADA', ?, ?)",
        ].join('\n');
        const [movimentacao] = await conexao.execute(sqlMovimentacao, [
            lote.insertId,
            dados.id_funcionario,
            dados.quantidade,
            dados.motivo ? String(dados.motivo).trim() : 'Entrada de estoque',
        ]);

        await conexao.commit();
        return {
            id_fornecimento: Number(fornecimento.insertId),
            id_lote_estoque: Number(lote.insertId),
            id_movimentacao_estoque: Number(movimentacao.insertId),
        };
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

async function registrarPerda(dados) {
    const idInsumo = Number(dados.id_insumo);
    const idFuncionario = Number(dados.id_funcionario);
    const quantidade = Number(String(dados.quantidade ?? '').replace(',', '.'));
    const motivo = String(dados.motivo ?? '').trim();

    if (!Number.isInteger(idInsumo) || idInsumo <= 0 ||
        !Number.isInteger(idFuncionario) || idFuncionario <= 0 ||
        !Number.isFinite(quantidade) || quantidade <= 0 ||
        !motivo || motivo.length > 255) {
        throw erroComStatus('Informe insumo, funcionário, quantidade positiva e motivo (até 255 caracteres).', 400);
    }

    const quantidadeSolicitada = Math.round(quantidade * 1000) / 1000;
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();

        const [insumos] = await conexao.execute(
            'SELECT id_insumo FROM insumo WHERE id_insumo = ? AND ativo = TRUE FOR UPDATE',
            [idInsumo]
        );
        if (insumos.length === 0) {
            throw erroComStatus('Insumo não encontrado ou inativo.', 404);
        }

        // Para perdas, lotes vencidos vêm primeiro para permitir o descarte deles.
        const sqlLotes = [
            'SELECT id_lote_estoque, validade',
            'FROM lote_estoque',
            'WHERE id_insumo = ?',
            'ORDER BY CASE WHEN validade IS NULL THEN 1 ELSE 0 END,',
            '         validade ASC, id_lote_estoque ASC',
            'FOR UPDATE',
        ].join('\n');
        const [lotes] = await conexao.execute(sqlLotes, [idInsumo]);

        let restante = quantidadeSolicitada;
        const movimentacoesCriadas = [];
        for (const lote of lotes) {
            const [movimentacoes] = await conexao.execute(
                'SELECT quantidade FROM movimentacao_estoque WHERE id_lote_estoque = ? FOR UPDATE',
                [lote.id_lote_estoque]
            );
            const saldo = Math.max(0, Math.round(
                movimentacoes.reduce((total, movimento) => total + Number(movimento.quantidade), 0) * 1000
            ) / 1000);
            if (saldo <= 0) continue;

            const quantidadePerdida = Math.min(saldo, restante);
            const [resultado] = await conexao.execute(
                [
                    'INSERT INTO movimentacao_estoque',
                    '    (id_lote_estoque, id_funcionario, id_item_venda, tipo, quantidade, motivo)',
                    "VALUES (?, ?, NULL, 'PERDA', ?, ?)",
                ].join('\n'),
                [lote.id_lote_estoque, idFuncionario, -quantidadePerdida, motivo]
            );
            movimentacoesCriadas.push(Number(resultado.insertId));
            restante = Math.round((restante - quantidadePerdida) * 1000) / 1000;
            if (restante <= 0) break;
        }

        if (restante > 0) {
            throw erroComStatus('Quantidade de perda maior que o estoque disponível desse insumo.', 409);
        }

        await conexao.commit();
        return {
            id_insumo: idInsumo,
            quantidade: quantidadeSolicitada,
            motivo,
            movimentacoes: movimentacoesCriadas,
            mensagem: 'Perda registrada e estoque atualizado.',
        };
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

module.exports = {
    listarFornecedores,
    criarFornecedor,
    listarInsumos,
    criarInsumo,
    atualizarInsumo,
    desativarInsumo,
    consultarEstoque,
    consultarAlertas,
    listarMovimentacoes,
    registrarEntrada,
    registrarPerda,
};
