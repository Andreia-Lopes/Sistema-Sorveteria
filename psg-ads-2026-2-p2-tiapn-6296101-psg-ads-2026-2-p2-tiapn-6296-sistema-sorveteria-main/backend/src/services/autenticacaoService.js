const pool = require("../config/database");
const bcrypt = require("bcrypt");

async function autenticarFuncionario(id, senha) {
  const [funcionarios] = await pool.execute(
    `SELECT
            f.id_funcionario,
            f.id_cargo,
            f.nome,
            f.email,
            f.senha_hash,
            f.ativo,
            f.foto_url,
            f.data_cadastro,
            c.nome AS cargo
        FROM funcionario f
        INNER JOIN cargo c ON f.id_cargo = c.id_cargo
        WHERE f.id_funcionario = ?`,
    [id],
  );
  if (funcionarios.length === 0) 
    return null;

  const funcionario = funcionarios[0];
  const senhaValida = await bcrypt.compare(senha, funcionario.senha_hash);

  if (!senhaValida) 
    return null;

  if (!funcionario.ativo) 
  {
    const erro = new Error("Esta conta está inativa.");
    erro.code = "CONTA_INATIVA";
    throw erro;
  }
  const { senha_hash, ...dadosFuncionario } = funcionario;
  return dadosFuncionario;
}

module.exports = { autenticarFuncionario };
