const autenticacaoService = require('../services/autenticacaoService');
const jwt = require('jsonwebtoken');

async function login(req, res) {
    try 
    {
        const { id, senha } = req.body;

        if (!id || !senha) 
        {
            return res.status(400).json({
                mensagem: 'Informe o ID e a senha.'
            });
        }
        const funcionario = await autenticacaoService.autenticarFuncionario(id, senha);

        if (!funcionario) 
        {
            return res.status(401).json({
                mensagem: 'ID ou senha incorretos.'
            });
        }
        const token = jwt.sign(
            {
                id: funcionario.id_funcionario,
                cargo: funcionario.cargo
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '6h'
            }
        );
        return res.status(200).json({
            mensagem: 'Login realizado com sucesso.',
            token,
            funcionario
        });
    } 
    catch (erro) 
    {
        if (erro.code === 'CONTA_INATIVA') 
        {
            return res.status(403).json({
                mensagem: erro.message
            });
        }
        console.error('Erro ao realizar login:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao realizar login.'
        });
    }
}

module.exports = { login };