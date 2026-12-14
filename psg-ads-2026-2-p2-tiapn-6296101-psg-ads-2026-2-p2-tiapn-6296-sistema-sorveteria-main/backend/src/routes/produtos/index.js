const express = require("express");
const pool = require("../../config/database");

const router = express.Router();
const idValido = (id) => Number.isSafeInteger(id) && id > 0 && id <= 2147483647;
const decimal = (valor, inteiros, casas) =>
  (typeof valor === "number" || typeof valor === "string") &&
  new RegExp(`^\\d{1,${inteiros}}(?:\\.\\d{1,${casas}})?$`).test(String(valor));

function validar(dados) {
  if (!dados || typeof dados.nome !== "string" || !dados.nome.trim() ||
      dados.nome.trim().length > 120 || !idValido(dados.id_categoria_produto) ||
      !["UN", "KG"].includes(dados.modalidade) ||
      !decimal(dados.preco, 10, 2) || Number(dados.preco) <= 0 ||
      typeof dados.ativo !== "boolean" || !Array.isArray(dados.composicao) ||
      !dados.composicao.length) return false;

  const ids = new Set();
  for (const item of dados.composicao) {
    if (!item || !idValido(item.id_insumo) || ids.has(item.id_insumo) ||
        !decimal(item.quantidade, 11, 3) || Number(item.quantidade) <= 0) return false;
    ids.add(item.id_insumo);
  }
  return true;
}

const saldoPorInsumo = `
  SELECT lote.id_insumo, SUM(mov.quantidade) AS saldo
    FROM lote_estoque lote
    JOIN movimentacao_estoque mov ON mov.id_lote_estoque = lote.id_lote_estoque
   WHERE lote.validade IS NULL OR lote.validade >= CURRENT_DATE()
   GROUP BY lote.id_insumo
`;

router.get("/", async (req, res) => {
  try {
    const [[categorias], [insumos], [linhas]] = await Promise.all([
      pool.query("SELECT id_categoria_produto, nome FROM categoria_produto ORDER BY nome"),
      pool.query("SELECT id_insumo, nome, unidade, ativo FROM insumo ORDER BY nome"),
      pool.query(`
        SELECT p.id_produto, p.id_categoria_produto, p.nome, p.modalidade, p.preco,
               p.ativo, categoria.nome AS categoria, c.id_insumo, c.quantidade,
               CASE WHEN p.ativo AND i.ativo AND c.quantidade > 0 THEN
                 CASE WHEN p.modalidade = 'UN'
                   THEN (GREATEST(COALESCE(s.saldo, 0), 0) * 1000)
                        DIV (c.quantidade * 1000)
                   ELSE ((GREATEST(COALESCE(s.saldo, 0), 0) * 1000000)
                        DIV (c.quantidade * 1000)) / 1000
                 END
               ELSE 0 END AS disponivel
          FROM produto p
          JOIN categoria_produto categoria ON categoria.id_categoria_produto = p.id_categoria_produto
          LEFT JOIN composicao_produto c ON c.id_produto = p.id_produto
          LEFT JOIN insumo i ON i.id_insumo = c.id_insumo
          LEFT JOIN (${saldoPorInsumo}) s ON s.id_insumo = c.id_insumo
         ORDER BY p.nome, c.id_insumo
      `),
    ]);

    const produtos = new Map();
    for (const linha of linhas) {
      const { id_insumo, quantidade, disponivel, ...campos } = linha;
      if (!produtos.has(linha.id_produto)) {
        produtos.set(linha.id_produto, {
          ...campos, ativo: Boolean(campos.ativo), composicao: [], disponivel: Number(disponivel),
        });
      }
      const produto = produtos.get(linha.id_produto);
      if (id_insumo !== null) produto.composicao.push({ id_insumo, quantidade });
      produto.disponivel = Math.min(produto.disponivel, Number(disponivel));
    }
    res.json({ produtos: [...produtos.values()], categorias, insumos });
  } catch (erro) {
    console.error("Falha na consulta do catálogo:", erro.code);
    res.status(500).json({ mensagem: "Não foi possível consultar o catálogo." });
  }
});

async function salvar(req, res) {
  const dados = req.body;
  const id = req.params.id === undefined ? null : Number(req.params.id);
  if ((id !== null && !idValido(id)) || !validar(dados)) {
    return res.status(400).json({ mensagem: "Confira o preço, a categoria e as quantidades. Use cada insumo uma vez." });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();
    const valores = [dados.id_categoria_produto, dados.nome.trim(), dados.modalidade, dados.preco, dados.ativo];
    let idProduto = id;
    if (id === null) {
      const [resultado] = await conn.execute(
        "INSERT INTO produto (id_categoria_produto, nome, modalidade, preco, ativo) VALUES (?, ?, ?, ?, ?)",
        valores
      );
      idProduto = resultado.insertId;
    } else {
      const [produto] = await conn.execute(
        "SELECT id_produto FROM produto WHERE id_produto = ? FOR UPDATE", [id]
      );
      if (!produto.length) {
        await conn.rollback();
        return res.status(404).json({ mensagem: "Produto não encontrado." });
      }
      await conn.execute(
        "UPDATE produto SET id_categoria_produto = ?, nome = ?, modalidade = ?, preco = ?, ativo = ? WHERE id_produto = ?",
        [...valores, id]
      );
      await conn.execute("DELETE FROM composicao_produto WHERE id_produto = ?", [id]);
    }

    const insumos = dados.composicao.map(({ id_insumo }) => id_insumo).sort((a, b) => a - b);
    const [ativos] = await conn.execute(
      `SELECT id_insumo FROM insumo WHERE ativo = TRUE AND id_insumo IN (${insumos.map(() => "?").join(", ")})
       ORDER BY id_insumo FOR SHARE`, insumos
    );
    if (ativos.length !== insumos.length) {
      await conn.rollback();
      return res.status(400).json({ mensagem: "Use apenas insumos ativos na ficha técnica." });
    }

    await conn.query("INSERT INTO composicao_produto (id_produto, id_insumo, quantidade) VALUES ?", [
      dados.composicao.map(({ id_insumo, quantidade }) => [idProduto, id_insumo, quantidade]),
    ]);
    await conn.commit();
    res.status(id === null ? 201 : 200).json({ id_produto: idProduto });
  } catch (erro) {
    if (conn) await conn.rollback();
    if (erro.code === "ER_DUP_ENTRY") return res.status(409).json({ mensagem: "Já existe um produto com esse nome." });
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ mensagem: "Categoria ou insumo não encontrado." });
    }
    console.error("Falha ao salvar produto:", erro.code);
    res.status(500).json({ mensagem: "Não foi possível salvar o produto." });
  } finally {
    if (conn) conn.release();
  }
}

router.post("/", salvar);
router.put("/:id", salvar);

module.exports = router;
