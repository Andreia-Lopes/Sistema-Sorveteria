const service = require('../services/vendaService');

function idPositivo(valor) {
    return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

function tratarErro(res, erro) {
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ mensagem: 'Funcionário ou cliente não encontrado.' });
    if (erro.status) return res.status(erro.status).json({ mensagem: erro.message });
    console.error('Erro na API de vendas:', erro);
    return res.status(500).json({ mensagem: 'Erro ao registrar ou consultar a venda.' });
}

async function listar(req, res) {
    try { return res.json(await service.listarVendas()); }
    catch (e) { return tratarErro(res, e); }
}

async function buscar(req, res) {
    if (!idPositivo(req.params.id)) return res.status(400).json({ mensagem: 'ID de venda inválido.' });
    try {
        const venda = await service.buscarVenda(Number(req.params.id));
        return venda ? res.json(venda) : res.status(404).json({ mensagem: 'Venda não encontrada.' });
    } catch (e) { return tratarErro(res, e); }
}

async function registrar(req, res) {
    const { id_funcionario, id_cliente, itens, vencimento } = req.body;
    const forma_pagamento = String(req.body.forma_pagamento || 'DINHEIRO').toUpperCase();
    if (!idPositivo(id_funcionario)) return res.status(400).json({ mensagem: 'Informe um funcionário válido.' });
    if (id_cliente !== undefined && id_cliente !== null && !idPositivo(id_cliente)) {
        return res.status(400).json({ mensagem: 'ID de cliente inválido.' });
    }
    if (!['PIX', 'CARTAO', 'DINHEIRO', 'FIADO'].includes(forma_pagamento)) {
        return res.status(400).json({ mensagem: 'Forma de pagamento inválida.' });
    }
    if (forma_pagamento === 'FIADO' && !idPositivo(id_cliente)) {
        return res.status(400).json({ mensagem: 'Selecione um cliente cadastrado para venda fiada.' });
    }
    if (forma_pagamento === "FIADO") {
      if (
        typeof vencimento !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(vencimento)
      ) {
        return res.status(400).json({
          mensagem: "Informe o vencimento do fiado.",
        });
      }

      const dataVencimento = new Date(vencimento + ":00-03:00");

      if (
        Number.isNaN(dataVencimento.getTime()) ||
        dataVencimento <= new Date() ||
        new Date(vencimento + ":00Z").toISOString().slice(0, 16) !== vencimento
      ) {
        return res.status(400).json({
          mensagem: "Informe uma data de vencimento válida e futura.",
        });
      }
    }
    if (!Array.isArray(itens) || itens.length === 0) return res.status(400).json({ mensagem: 'Adicione pelo menos um item à venda.' });

    const itensNormalizados = itens.map((item) => ({
        id_produto: Number(item.id_produto),
        quantidade: Number(item.quantidade),
        unidade_venda: item.unidade_venda,
    }));
    if (itensNormalizados.some((item) => !idPositivo(item.id_produto) || !Number.isFinite(item.quantidade) || item.quantidade <= 0 || Math.round(item.quantidade * 1000) !== item.quantidade * 1000)) {
        return res.status(400).json({ mensagem: 'Cada item precisa de produto válido e quantidade positiva com até três casas decimais.' });
    }
    if (itensNormalizados.some((item) => item.unidade_venda !== undefined && !['KG', 'UN'].includes(item.unidade_venda))) {
        return res.status(400).json({ mensagem: 'A unidade de venda deve ser KG ou UN.' });
    }

    try {
        const venda = await service.registrarVenda({
          id_funcionario: Number(id_funcionario),
          id_cliente: id_cliente ? Number(id_cliente) : null,

          forma_pagamento,
          vencimento:
            forma_pagamento === "FIADO"
              ? vencimento.replace("T", " ") + ":00"
              : null,
          itens: itensNormalizados,
        });
        return res.status(201).json({ mensagem: 'Venda registrada e estoque atualizado.', venda });
    } catch (e) { return tratarErro(res, e); }
}

module.exports = { listar, buscar, registrar };
