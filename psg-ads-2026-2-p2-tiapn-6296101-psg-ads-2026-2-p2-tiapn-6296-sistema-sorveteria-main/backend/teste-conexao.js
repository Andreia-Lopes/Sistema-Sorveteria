const pool = require("./src/config/database");

async function testarConexao() {
  try {
    const [tabelas] = await pool.query("SHOW TABLES");

    console.log("Conexão realizada com sucesso!");
    console.table(tabelas);
  } catch (erro) {
    console.error("Código:", erro.code);
    console.error("Mensagem:", erro.message);
  } finally {
    await pool.end();
  }
}

testarConexao();
