const produtoService = require('../services/produtoService');

function inteiroPositivo(valor) {
    return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

function validarProduto(body) {
    const preco = Number(body.preco);
    if (!body.nome || !String(body.nome).trim()) return 'Informe o nome do produto.';
    if (String(body.nome).trim().length > 120) return 'O nome do produto deve ter até 120 caracteres.';
    if (!inteiroPositivo(body.id_categoria_produto)) return 'Informe uma categoria válida.';
    if (!['KG', 'UN'].includes(body.modalidade)) return 'A modalidade deve ser KG ou UN.';
    if (!Number.isFinite(preco) || preco < 0 || preco > 9999999999.99 || Math.round(preco * 100) !== preco * 100) return 'Informe um preço válido com até duas casas decimais.';
    if (body.ativo !== undefined && ![true, false, 0, 1, '0', '1', 'true', 'false'].includes(body.ativo)) return 'O campo ativo deve ser verdadeiro ou falso.';
    return null;
}

function tratarErro(res, erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ mensagem: 'Já existe um produto com esse nome.' });
    }
    if (erro.status) return res.status(erro.status).json({ mensagem: erro.message });
    console.error('Erro na API de produtos:', erro);
    return res.status(500).json({ mensagem: 'Erro ao processar produtos.' });
}

async function listarCategorias(req, res) {
    try { return res.json(await produtoService.listarCategorias()); }
    catch (erro) { return tratarErro(res, erro); }
}

async function criarCategoria(req, res) {
    const nome = String(req.body.nome || '').trim();
    if (!nome) return res.status(400).json({ mensagem: 'Informe o nome da categoria.' });
    if (nome.length > 80) return res.status(400).json({ mensagem: 'O nome da categoria deve ter até 80 caracteres.' });
    try { return res.status(201).json(await produtoService.criarCategoria(nome)); }
    catch (erro) { return tratarErro(res, erro); }
}

async function listar(req, res) {
    try { return res.json(await produtoService.listarProdutos()); }
    catch (erro) { return tratarErro(res, erro); }
}

async function buscar(req, res) {
    if (!inteiroPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    try {
        const produto = await produtoService.buscarProduto(Number(req.params.id));
        return produto ? res.json(produto) : res.status(404).json({ mensagem: 'Produto não encontrado.' });
    } catch (erro) { return tratarErro(res, erro); }
}

async function criar(req, res) {
    const mensagem = validarProduto(req.body);
    if (mensagem) return res.status(400).json({ mensagem });
    try {
        const produto = await produtoService.criarProduto({
            ...req.body,
            id_categoria_produto: Number(req.body.id_categoria_produto),
            preco: Number(req.body.preco),
            ativo: req.body.ativo === undefined ? true : [true, 1, '1', 'true'].includes(req.body.ativo),
        });
        return res.status(201).json(produto);
    } catch (erro) { return tratarErro(res, erro); }
}

async function atualizar(req, res) {
    if (!inteiroPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    const mensagem = validarProduto(req.body);
    if (mensagem) return res.status(400).json({ mensagem });
    try {
        const produto = await produtoService.atualizarProduto(Number(req.params.id), {
            ...req.body,
            id_categoria_produto: Number(req.body.id_categoria_produto),
            preco: Number(req.body.preco),
            ativo: req.body.ativo === undefined ? true : [true, 1, '1', 'true'].includes(req.body.ativo),
        });
        return res.json(produto);
    } catch (erro) { return tratarErro(res, erro); }
}

async function desativar(req, res) {
    if (!inteiroPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    try {
        await produtoService.desativarProduto(Number(req.params.id));
        return res.status(204).end();
    } catch (erro) { return tratarErro(res, erro); }
}

async function obterComposicao(req, res) {
    if (!inteiroPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    try { return res.json(await produtoService.listarComposicao(Number(req.params.id))); }
    catch (erro) { return tratarErro(res, erro); }
}

async function atualizarComposicao(req, res) {
    if (!inteiroPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    if (!Array.isArray(req.body.insumos)) return res.status(400).json({ mensagem: 'Envie uma lista de insumos.' });
    const insumos = req.body.insumos.map((item) => ({
        id_insumo: Number(item.id_insumo),
        quantidade: Number(item.quantidade),
    }));
    if (insumos.some((item) => !inteiroPositivo(item.id_insumo) || !Number.isFinite(item.quantidade) || item.quantidade <= 0)) {
        return res.status(400).json({ mensagem: 'Cada insumo precisa de um ID e uma quantidade maior que zero.' });
    }
    if (insumos.some((item) => Math.round(item.quantidade * 1000) !== item.quantidade * 1000)) {
        return res.status(400).json({ mensagem: 'As quantidades da ficha técnica devem ter até três casas decimais.' });
    }
    try {
        return res.json(await produtoService.salvarComposicao(Number(req.params.id), insumos));
    } catch (erro) { return tratarErro(res, erro); }
}

module.exports = { listarCategorias, criarCategoria, listar, buscar, criar, atualizar, desativar, obterComposicao, atualizarComposicao };
