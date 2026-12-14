const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
    const autorizacao = req.headers.authorization;

    if (!autorizacao) 
    {
        return res.status(401).json({
            mensagem: 'Acesso não autorizado. Faça login.'
        });
    }
    const token = autorizacao.split(' ')[1];

    if (!token) 
    {
        return res.status(401).json({
            mensagem: 'Token não informado.'
        });
    }
    try 
    {
        const dadosToken = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = dadosToken;
        next();
    } 
    catch (erro) 
    {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }
}

module.exports = verificarToken;