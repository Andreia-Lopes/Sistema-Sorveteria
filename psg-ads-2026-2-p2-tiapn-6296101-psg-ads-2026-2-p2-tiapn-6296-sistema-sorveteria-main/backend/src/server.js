require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/database");

const financeiroRoutes = require("./routes/financeiro.routes");
const autenticacaoRoutes = require("./routes/autenticacaoRoutes");
const funcionarioRoutes = require("./routes/funcionarioRoutes");
const fiadoRoutes = require("./routes/fiado.routes");
const estoqueRoutes = require("./routes/estoqueRoutes");
const perdaEstoqueRoutes = require("./routes/perdaEstoqueRoutes");
const vendaRoutes = require("./routes/vendaRoutes");
const clienteRoutes = require("./routes/clienteRoutes");
const caixaRoutes = require("./routes/caixaRoutes");

const produtosRoutes = require("./routes/produtos");

const climaRoutes = require("./routes/clima.routes");

const emailRoutes = require("./routes/email.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/financeiro", financeiroRoutes);
app.use("/api/autenticacao", autenticacaoRoutes);
app.use("/api/funcionarios", funcionarioRoutes);

app.use("/api", estoqueRoutes);
app.use("/api", perdaEstoqueRoutes);

app.use("/api/vendas", vendaRoutes);
app.use("/api/clientes", clienteRoutes);
app.use("/api/caixa", caixaRoutes);
app.use("/api/fiados", fiadoRoutes);

app.use("/api/produtos", produtosRoutes);

app.use("/api/clima", climaRoutes);
app.use("/api/email", emailRoutes);

app.get("/", (req, res) => {
  res.json({ mensagem: "API da sorveteria funcionando!" });
});

app.get("/api/status", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ api: "online", banco: "conectado" });
  } catch (erro) {
    console.error("Erro ao verificar o banco:", erro.message);
    res.status(503).json({ api: "online", banco: "desconectado" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Servidor rodando na porta " + PORT);
});
