const funcionarioService = require('../services/funcionarioService');

async function listarFuncionarios(req, res) {
    try 
    {
        const funcionarios = await funcionarioService.listarFuncionarios();

        return res.status(200).json(funcionarios);
    } 
    catch (erro) 
    {
        console.error('Erro ao listar funcionários:', erro);

        return res.status(500).json({
            mensagem: 'Erro ao buscar funcionários.'
        });
    }
}
async function buscarFuncionarioPorId(req, res) {
    try 
    {
        const { id } = req.params;
        const funcionario = await funcionarioService.buscarFuncionarioPorId(id);
        if (!funcionario) 
        {
            return res.status(404).json({
                mensagem: 'Funcionário não encontrado.'
            });
        }
        return res.status(200).json(funcionario);
    } 
    catch (erro) 
    {
        console.error('Erro ao buscar funcionário:', erro);

        return res.status(500).json({
            mensagem: 'Erro ao buscar funcionário.'
        });
    }
}
async function cadastrarFuncionario(req, res) {
    try 
    {
        const { id_cargo, nome, email, senha, ativo, foto_url } = req.body;

        if (!id_cargo || !nome || !email || !senha) 
        {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }
        if (![1, 2].includes(Number(id_cargo))) 
        {
            return res.status(400).json({
                mensagem: 'Cargo inválido.'
            });
        }
        const funcionario = await funcionarioService.cadastrarFuncionario({
            id_cargo,
            nome,
            email,
            senha,
            ativo,
            foto_url
        });

        return res.status(201).json({
            mensagem: 'Funcionário cadastrado com sucesso.',
            funcionario
        });

    } 
    catch (erro)
    {
        if (erro.code === 'ER_DUP_ENTRY') 
        {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        console.error('Erro ao cadastrar funcionário:', erro);

        return res.status(500).json({
            mensagem: 'Erro ao cadastrar funcionário.'
        });
    }
}

async function atualizarFuncionario(req, res) {
    try 
    {
        const { id } = req.params;
        const { id_cargo, nome, email, senha, ativo, foto_url } = req.body;

        if (!id_cargo || !nome || !email) 
        {
            return res.status(400).json({
                mensagem: 'Preencha os campos obrigatórios.'
            });
        }
        if (![1, 2].includes(Number(id_cargo))) 
        {
            return res.status(400).json({
                mensagem: 'Cargo inválido.'
            });
        }
        const funcionarioExistente = await funcionarioService.buscarFuncionarioPorId(id);

        if (!funcionarioExistente) 
        {
            return res.status(404).json({
                mensagem: 'Funcionário não encontrado.'
            });
        }
        const funcionario = await funcionarioService.atualizarFuncionario(id, {
            id_cargo,
            nome,
            email,
            senha,
            ativo,
            foto_url
        });

        return res.status(200).json({
            mensagem: 'Funcionário atualizado com sucesso.',
            funcionario
        });

    } 
    catch (erro) 
    {
        if (erro.code === 'ER_DUP_ENTRY') 
        {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        console.error('Erro ao atualizar funcionário:', erro);

        return res.status(500).json({
            mensagem: 'Erro ao atualizar funcionário.'
        });
    }
}

module.exports = {
    listarFuncionarios,
    buscarFuncionarioPorId,
    cadastrarFuncionario,
    atualizarFuncionario
};