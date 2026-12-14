const clienteService = require('../services/clienteServices');

async function listarClientes(req, res) {
    try {
        const clientes = await clienteService.listarClientes();
        return res.json(clientes);
    } catch (erro) {
        console.error('Erro ao listar clientes:', erro.message);
        return res.status(500).json({
            mensagem: 'Não foi possível listar os clientes.'
        });
    }
}

async function buscarClientePorId(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            mensagem: 'Informe um ID válido.'
        });
    }

    try {
        const cliente = await clienteService.buscarClientePorId(id);

        if (!cliente) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        return res.json(cliente);
    } catch (erro) {
        console.error('Erro ao buscar cliente:', erro.message);
        return res.status(500).json({
            mensagem: 'Não foi possível buscar o cliente.'
        });
    }
}

async function cadastrarCliente(req, res) {
    const nome = String(req.body.nome || '').trim();
    const telefone = String(req.body.telefone || '').trim();

    if (!nome || nome.length > 120 || telefone.length > 25) {
        return res.status(400).json({
            mensagem: 'Informe nome e telefone válidos.'
        });
    }

    try {
        const resultado = await clienteService.cadastrarCliente(nome, telefone);

        return res.status(resultado.existente ? 200 : 201).json(resultado.cliente);
    } catch (erro) {
        console.error('Erro ao cadastrar cliente:', erro.message);
        return res.status(500).json({
            mensagem: 'Não foi possível cadastrar o cliente.'
        });
    }
}

async function atualizarTelefone(req, res) {
  try {
    const idCliente = Number(req.params.id);

    let telefone = String(req.body?.telefone ?? "").trim();

    if (!Number.isSafeInteger(idCliente) || idCliente <= 0) {
      return res.status(400).json({
        mensagem: "Cliente inválido.",
      });
    }

    if (!/^\+?[\d\s()-]+$/.test(telefone)) {
      return res.status(400).json({
        mensagem: "Telefone inválido.",
      });
    }

    telefone = telefone.replace(/\D/g, "");

    // Remove o código do Brasil, quando informado
    if (
      telefone.startsWith("55") &&
      (telefone.length === 12 || telefone.length === 13)
    ) {
      telefone = telefone.slice(2);
    }

    // Valida DDD e telefone brasileiro
    if (!/^[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(telefone)) {
      return res.status(400).json({
        mensagem: "Informe um telefone válido com DDD.",
      });
    }

    const cliente = await clienteService.atualizarTelefone(idCliente, telefone);

    return res.status(200).json({
      mensagem: "Telefone atualizado com sucesso.",
      cliente,
    });
  } catch (erro) {
    if (erro.status === 404 || erro.status === 409) {
      return res.status(erro.status).json({
        mensagem: erro.message,
      });
    }

    console.error("Erro ao atualizar telefone:", erro.code);

    return res.status(500).json({
      mensagem: "Erro ao atualizar telefone.",
    });
  }
}
module.exports = {
  listarClientes,
  buscarClientePorId,
  cadastrarCliente,
  atualizarTelefone,
};