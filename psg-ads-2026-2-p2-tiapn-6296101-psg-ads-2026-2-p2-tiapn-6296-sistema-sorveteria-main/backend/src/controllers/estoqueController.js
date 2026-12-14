const service = require('../services/estoqueService');

function idPositivo(valor) {
    return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

function tratarErro(res, erro) {
    if (erro.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensagem: 'Já existe um registro com esse nome.' });
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ mensagem: 'Fornecedor, funcionário ou insumo não encontrado.' });
    if (erro.status) return res.status(erro.status).json({ mensagem: erro.message });
    console.error('Erro na API de estoque:', erro);
    return res.status(500).json({ mensagem: 'Erro ao processar o estoque.' });
}

function validarInsumo(body) {
    if (!body.nome || !String(body.nome).trim()) return 'Informe o nome do insumo.';
    if (String(body.nome).trim().length > 120) return 'O nome do insumo deve ter até 120 caracteres.';
    if (!['g', 'ml', 'un'].includes(body.unidade)) return 'A unidade deve ser g, ml ou un.';
    if (!Number.isFinite(Number(body.quantidade_referencia)) || Number(body.quantidade_referencia) <= 0 || Math.round(Number(body.quantidade_referencia) * 1000) !== Number(body.quantidade_referencia) * 1000) return 'A quantidade de referência deve ser maior que zero e ter até três casas decimais.';
    const alerta = body.percentual_alerta === undefined ? 50 : Number(body.percentual_alerta);
    if (!Number.isFinite(alerta) || alerta < 0 || alerta > 100) return 'O percentual de alerta deve estar entre 0 e 100.';
    return null;
}

function dadosInsumo(body) {
    return {
        nome: String(body.nome).trim(),
        unidade: body.unidade,
        quantidade_referencia: Number(body.quantidade_referencia),
        percentual_alerta: body.percentual_alerta === undefined ? 50 : Number(body.percentual_alerta),
        ativo: body.ativo === undefined ? true : [true, 1, '1', 'true'].includes(body.ativo),
    };
}

async function listarFornecedores(req, res) {
    try { return res.json(await service.listarFornecedores()); }
    catch (e) { return tratarErro(res, e); }
}

async function criarFornecedor(req, res) {
    const nome = String(req.body.nome || '').trim();
    if (!nome) return res.status(400).json({ mensagem: 'Informe o nome do fornecedor.' });
    if (nome.length > 120) return res.status(400).json({ mensagem: 'O nome do fornecedor deve ter até 120 caracteres.' });
    if (req.body.telefone && String(req.body.telefone).length > 25) {
        return res.status(400).json({ mensagem: 'O telefone deve ter até 25 caracteres.' });
    }
    try {
        return res.status(201).json(await service.criarFornecedor({ nome, telefone: req.body.telefone }));
    } catch (e) { return tratarErro(res, e); }
}

async function listarInsumos(req, res) {
    try { return res.json(await service.listarInsumos()); }
    catch (e) { return tratarErro(res, e); }
}

async function criarInsumo(req, res) {
    const mensagem = validarInsumo(req.body);
    if (mensagem) return res.status(400).json({ mensagem });
    try { return res.status(201).json(await service.criarInsumo(dadosInsumo(req.body))); }
    catch (e) { return tratarErro(res, e); }
}

async function atualizarInsumo(req, res) {
    if (!idPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de insumo inválido.' });
    const mensagem = validarInsumo(req.body);
    if (mensagem) return res.status(400).json({ mensagem });
    const dados = dadosInsumo(req.body);
    if (dados.ativo) {
        const saldo = String(req.body.quantidade_disponivel ?? '');
        if (!/^\d{1,11}(?:\.\d{1,3})?$/.test(saldo)) {
            return res.status(400).json({ mensagem: 'Informe a quantidade disponível com até três casas decimais.' });
        }
        dados.quantidade_disponivel = Number(saldo);
        dados.id_funcionario = idPositivo(req.body.id_funcionario) ? Number(req.body.id_funcionario) : null;
        dados.motivo = String(req.body.motivo ?? '').trim();
        if (dados.motivo.length > 255) return res.status(400).json({ mensagem: 'O motivo deve ter até 255 caracteres.' });
    }
    try { return res.json(await service.atualizarInsumo(Number(req.params.id), dados)); }
    catch (e) { return tratarErro(res, e); }
}

async function desativarInsumo(req, res) {
    if (!idPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de insumo inválido.' });
    try {
        await service.desativarInsumo(Number(req.params.id));
        return res.status(204).end();
    } catch (e) { return tratarErro(res, e); }
}

async function consultarEstoque(req, res) {
    try { return res.json(await service.consultarEstoque()); }
    catch (e) { return tratarErro(res, e); }
}

async function consultarAlertas(req, res) {
    try { return res.json(await service.consultarAlertas()); }
    catch (e) { return tratarErro(res, e); }
}

async function listarMovimentacoes(req, res) {
    try { return res.json(await service.listarMovimentacoes()); }
    catch (e) { return tratarErro(res, e); }
}

async function registrarEntrada(req, res) {
    const body = req.body;
    const ids = ['id_fornecedor', 'id_funcionario', 'id_insumo'];
    if (ids.some((campo) => !idPositivo(body[campo]))) {
        return res.status(400).json({ mensagem: 'Informe fornecedor, funcionário e insumo válidos.' });
    }
    if (!Number.isFinite(Number(body.quantidade)) || Number(body.quantidade) <= 0) {
        return res.status(400).json({ mensagem: 'A quantidade da entrada deve ser maior que zero.' });
    }
    if (Math.round(Number(body.quantidade) * 1000) !== Number(body.quantidade) * 1000) {
        return res.status(400).json({ mensagem: 'A quantidade da entrada deve ter até três casas decimais.' });
    }
    if (!Number.isFinite(Number(body.custo_unitario)) || Number(body.custo_unitario) < 0) {
        return res.status(400).json({ mensagem: 'Informe um custo unitário válido.' });
    }
    if (body.validade && !/^\d{4}-\d{2}-\d{2}$/.test(body.validade)) {
        return res.status(400).json({ mensagem: 'A validade deve estar no formato AAAA-MM-DD.' });
    }
    try {
        const resultado = await service.registrarEntrada({
            id_fornecedor: Number(body.id_fornecedor),
            id_funcionario: Number(body.id_funcionario),
            id_insumo: Number(body.id_insumo),
            quantidade: Number(body.quantidade),
            custo_unitario: Number(body.custo_unitario),
            validade: body.validade || null,
            motivo: body.motivo,
        });
        return res.status(201).json({ mensagem: 'Entrada registrada.', ...resultado });
    } catch (e) { return tratarErro(res, e); }
}

module.exports = {
    listarInsumos,
    listarFornecedores,
    criarFornecedor,
    criarInsumo,
    atualizarInsumo,
    desativarInsumo,
    consultarEstoque,
    consultarAlertas,
    listarMovimentacoes,
    registrarEntrada,
};
