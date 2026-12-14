const pool = require('../config/database');

function erroComStatus(mensagem, status = 404) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

const selectProduto = [
    'SELECT p.id_produto, p.id_categoria_produto, c.nome AS categoria,',
    '       p.nome, p.modalidade, p.preco, p.ativo,',
    '       disponibilidade.disponivel AS disponibilidade',
    'FROM produto p',
    'INNER JOIN categoria_produto c ON c.id_categoria_produto = p.id_categoria_produto',
    'LEFT JOIN (',
    '    SELECT cp.id_produto,',
    '           FLOOR(MIN(CASE WHEN i.ativo = TRUE',
    '               THEN COALESCE(e.disponivel, 0) / cp.quantidade',
    '               ELSE 0 END) * 1000) / 1000 AS disponivel',
    '    FROM composicao_produto cp',
    '    INNER JOIN insumo i ON i.id_insumo = cp.id_insumo',
    '    LEFT JOIN vw_estoque e ON e.id_insumo = cp.id_insumo',
    '    GROUP BY cp.id_produto',
    ') disponibilidade ON disponibilidade.id_produto = p.id_produto',
].join('\n');

function normalizarProduto(produto) {
    if (!produto) return null;
    return {
        ...produto,
        id_produto: Number(produto.id_produto),
        id_categoria_produto: Number(produto.id_categoria_produto),
        preco: Number(produto.preco),
        ativo: Boolean(produto.ativo),
        disponibilidade: produto.disponibilidade === null
            ? null
            : Number(produto.disponibilidade),
    };
}

async function listarCategorias() {
    const [categorias] = await pool.execute(
        'SELECT id_categoria_produto, nome FROM categoria_produto ORDER BY nome'
    );
    return categorias.map((categoria) => ({
        ...categoria,
        id_categoria_produto: Number(categoria.id_categoria_produto),
    }));
}

async function criarCategoria(nome) {
    const [resultado] = await pool.execute(
        'INSERT INTO categoria_produto (nome) VALUES (?)',
        [nome]
    );
    return { id_categoria_produto: Number(resultado.insertId), nome };
}

async function listarProdutos() {
    const [produtos] = await pool.execute(selectProduto + '\nORDER BY p.nome');
    return produtos.map(normalizarProduto);
}

async function buscarProduto(id) {
    const [produtos] = await pool.execute(
        selectProduto + '\nWHERE p.id_produto = ? LIMIT 1',
        [id]
    );
    return normalizarProduto(produtos[0]);
}

async function criarProduto(dados) {
    const sql = [
        'INSERT INTO produto',
        '    (id_categoria_produto, nome, modalidade, preco, ativo)',
        'VALUES (?, ?, ?, ?, ?)',
    ].join('\n');
    const [resultado] = await pool.execute(sql, [
        dados.id_categoria_produto,
        String(dados.nome).trim(),
        dados.modalidade,
        dados.preco,
        dados.ativo,
    ]);
    return buscarProduto(resultado.insertId);
}

async function atualizarProduto(id, dados) {
    const sql = [
        'UPDATE produto',
        'SET id_categoria_produto = ?, nome = ?, modalidade = ?, preco = ?, ativo = ?',
        'WHERE id_produto = ?',
    ].join('\n');
    await pool.execute(sql, [
        dados.id_categoria_produto,
        String(dados.nome).trim(),
        dados.modalidade,
        dados.preco,
        dados.ativo,
        id,
    ]);
    const produto = await buscarProduto(id);
    if (!produto) throw erroComStatus('Produto não encontrado.');
    return produto;
}

async function desativarProduto(id) {
    const [resultado] = await pool.execute(
        'UPDATE produto SET ativo = FALSE WHERE id_produto = ?',
        [id]
    );
    if (resultado.affectedRows === 0) {
        throw erroComStatus('Produto não encontrado.');
    }
}

async function listarComposicao(idProduto) {
    const sql = [
        'SELECT cp.id_insumo, i.nome, i.unidade, cp.quantidade',
        'FROM composicao_produto cp',
        'INNER JOIN insumo i ON i.id_insumo = cp.id_insumo',
        'WHERE cp.id_produto = ?',
        'ORDER BY i.nome',
    ].join('\n');
    const [insumos] = await pool.execute(sql, [idProduto]);
    return insumos.map((insumo) => ({
        ...insumo,
        id_insumo: Number(insumo.id_insumo),
        quantidade: Number(insumo.quantidade),
    }));
}

async function salvarComposicao(idProduto, insumos) {
    const ids = insumos.map((item) => item.id_insumo);
    if (new Set(ids).size !== ids.length) {
        throw erroComStatus('A ficha técnica contém insumos repetidos.', 400);
    }

    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();

        const [produtos] = await conexao.execute(
            'SELECT id_produto FROM produto WHERE id_produto = ? FOR UPDATE',
            [idProduto]
        );
        if (produtos.length === 0) {
            throw erroComStatus('Produto não encontrado.');
        }

        if (ids.length > 0) {
            const marcadores = ids.map(() => '?').join(', ');
            const sql = [
                'SELECT id_insumo FROM insumo',
                'WHERE ativo = TRUE AND id_insumo IN (' + marcadores + ')',
            ].join('\n');
            const [encontrados] = await conexao.execute(sql, ids);
            if (encontrados.length !== ids.length) {
                throw erroComStatus('Um ou mais insumos não existem ou estão inativos.', 400);
            }
        }

        await conexao.execute(
            'DELETE FROM composicao_produto WHERE id_produto = ?',
            [idProduto]
        );
        for (const insumo of insumos) {
            const sql = [
                'INSERT INTO composicao_produto (id_produto, id_insumo, quantidade)',
                'VALUES (?, ?, ?)',
            ].join('\n');
            await conexao.execute(sql, [
                idProduto,
                insumo.id_insumo,
                insumo.quantidade,
            ]);
        }
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    return listarComposicao(idProduto);
}

module.exports = {
    listarCategorias,
    criarCategoria,
    listarProdutos,
    buscarProduto,
    criarProduto,
    atualizarProduto,
    desativarProduto,
    listarComposicao,
    salvarComposicao,
};
