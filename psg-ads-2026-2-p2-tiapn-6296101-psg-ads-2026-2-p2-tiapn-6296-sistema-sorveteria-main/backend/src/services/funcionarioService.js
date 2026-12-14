const pool = require('../config/database');
const bcrypt = require('bcrypt');

async function listarFuncionarios() {
    const [funcionarios] = await pool.execute(
        `SELECT
            f.id_funcionario,
            f.id_cargo,
            f.nome,
            f.email,
            f.ativo,
            f.foto_url,
            f.data_cadastro,
            c.nome AS cargo
        FROM funcionario f
        INNER JOIN cargo c ON f.id_cargo = c.id_cargo
        ORDER BY f.id_funcionario`
    );

    return funcionarios;
}
async function buscarFuncionarioPorId(id) {
    const [funcionarios] = await pool.execute(
        `SELECT
            f.id_funcionario,
            f.id_cargo,
            f.nome,
            f.email,
            f.ativo,
            f.foto_url,
            f.data_cadastro,
            c.nome AS cargo
        FROM funcionario f
        INNER JOIN cargo c ON f.id_cargo = c.id_cargo
        WHERE f.id_funcionario = ?`,
        [id]
    );

    return funcionarios[0] || null;
}
async function cadastrarFuncionario(dados) {
    const senhaHash = await bcrypt.hash(dados.senha, 10);

    const [resultado] = await pool.execute(
        `INSERT INTO funcionario
            (id_cargo, nome, email, senha_hash, ativo, foto_url)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            dados.id_cargo,
            dados.nome,
            dados.email,
            senhaHash,
            dados.ativo ?? true,
            dados.foto_url || null
        ]
    );

    return buscarFuncionarioPorId(resultado.insertId);
}
async function atualizarFuncionario(id, dados) {
    let consulta;
    let valores;

    if (dados.senha) 
    {
        const senhaHash = await bcrypt.hash(dados.senha, 10);
        consulta = `UPDATE funcionario
            SET id_cargo = ?, nome = ?, email = ?, senha_hash = ?, ativo = ?, foto_url = ?
            WHERE id_funcionario = ?`;

        valores = [
            dados.id_cargo,
            dados.nome,
            dados.email,
            senhaHash,
            dados.ativo,
            dados.foto_url || null,
            id
        ];
    } 
    else 
    {
        consulta = `UPDATE funcionario
            SET id_cargo = ?, nome = ?, email = ?, ativo = ?, foto_url = ?
            WHERE id_funcionario = ?`;

        valores = [
            dados.id_cargo,
            dados.nome,
            dados.email,
            dados.ativo,
            dados.foto_url || null,
            id
        ];
    }
    await pool.execute(consulta, valores);

    return buscarFuncionarioPorId(id);
}

module.exports = {
    listarFuncionarios,
    buscarFuncionarioPorId,
    cadastrarFuncionario,
    atualizarFuncionario
};