const express = require('express');
const pool = require('../config/database');
const router = express.Router();

router.get('/aberto', async (req, res) => {
  try {
    const [caixas] = await pool.execute(
      'SELECT id_caixa, aberto_em, saldo_inicial FROM caixa WHERE fechado_em IS NULL ORDER BY aberto_em DESC, id_caixa DESC LIMIT 1'
    );
    res.json(caixas[0] || null);
  } catch (erro) {
    console.error('Erro ao consultar caixa aberto:', erro.message);
    res.status(500).json({ mensagem: 'Não foi possível consultar o caixa.' });
  }
});

router.post('/abrir', async (req, res) => {
  const idFuncionario = Number(req.body.id_funcionario);
  const saldoInicial = Number(req.body.saldo_inicial ?? 0);
  if (!Number.isInteger(idFuncionario) || idFuncionario <= 0 ||
      !Number.isFinite(saldoInicial) || saldoInicial < 0 ||
      Math.round(saldoInicial * 100) !== saldoInicial * 100) {
    return res.status(400).json({ mensagem: 'Informe funcionário e saldo inicial válido.' });
  }
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    const [abertos] = await conexao.execute(
      'SELECT id_caixa FROM caixa WHERE fechado_em IS NULL FOR UPDATE'
    );
    if (abertos.length) {
      await conexao.rollback();
      return res.status(409).json({ mensagem: 'Já existe um caixa aberto.' });
    }
    const [resultado] = await conexao.execute(
      'INSERT INTO caixa (id_abertura, saldo_inicial) VALUES (?, ?)',
      [idFuncionario, saldoInicial]
    );
    await conexao.commit();
    res.status(201).json({ id_caixa: resultado.insertId, saldo_inicial: saldoInicial });
  } catch (erro) {
    await conexao.rollback();
    console.error('Erro ao abrir caixa:', erro.message);
    res.status(500).json({ mensagem: 'Não foi possível abrir o caixa.' });
  } finally {
    conexao.release();
  }
});

module.exports = router;
