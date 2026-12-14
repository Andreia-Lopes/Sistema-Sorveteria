const estoqueService = require('../services/estoqueService');

async function registrarPerda(req, res) {
    try {
        const resultado = await estoqueService.registrarPerda(req.body || {});
        return res.status(201).json(resultado);
    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status ? erro.message : 'Não foi possível registrar a perda.',
        });
    }
}

module.exports = { registrarPerda };
