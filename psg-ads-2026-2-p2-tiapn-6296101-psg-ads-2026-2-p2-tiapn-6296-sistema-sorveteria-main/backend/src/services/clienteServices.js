const pool = require('../config/database');

async function listarClientes() {
    const [clientes] = await pool.execute(
        'SELECT id_cliente, nome, telefone FROM cliente ORDER BY nome'
    );

    return clientes;
}

async function buscarClientePorId(id) {
    const [clientes] = await pool.execute(
        'SELECT id_cliente, nome, telefone FROM cliente WHERE id_cliente = ?',
        [id]
    );

    return clientes[0] || null;
}

async function cadastrarCliente(nome, telefone) {
    if (telefone) {
        const [existentes] = await pool.execute(
            'SELECT id_cliente, nome, telefone FROM cliente WHERE telefone = ? LIMIT 1',
            [telefone]
        );

        if (existentes.length) {
            return { cliente: existentes[0], existente: true };
        }
    }

    const [resultado] = await pool.execute(
        'INSERT INTO cliente (nome, telefone) VALUES (?, ?)',
        [nome, telefone || null]
    );

    const cliente = await buscarClientePorId(resultado.insertId);

    return { cliente, existente: false };
}
async function atualizarTelefone(idCliente, telefone) {
  const [existentes] = await pool.execute(
    `SELECT id_cliente
         FROM cliente
         WHERE REGEXP_REPLACE(telefone, '[^0-9]', '')
               IN (?, ?)
         AND id_cliente <> ?`,
    [telefone, "55" + telefone, idCliente],
  );

  if (existentes.length > 0) {
    const erro = new Error("Este telefone já pertence a outro cliente.");

    erro.status = 409;
    throw erro;
  }

  const [resultado] = await pool.execute(
    `UPDATE cliente
         SET telefone = ?
         WHERE id_cliente = ?`,
    [telefone, idCliente],
  );

  if (resultado.affectedRows === 0) {
    const erro = new Error("Cliente não encontrado.");
    erro.status = 404;
    throw erro;
  }

  return buscarClientePorId(idCliente);
}
module.exports = {
  listarClientes,
  buscarClientePorId,
  cadastrarCliente,
  atualizarTelefone,
};