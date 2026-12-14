import Temporizador from '../../components/Temporizador/Temporizador';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRound, LogOut, Pencil, UserPlus, X } from 'lucide-react';
import Sidebar from '../../components/Sidebar/Sidebar';
import './usuario.css';

function formatarFuncionario(funcionario) {
    return {
        ...funcionario,
        id: funcionario.id_funcionario,
        cargo: Number(funcionario.id_cargo) === 1 ? 'gerente' : 'atendente',
        status: funcionario.ativo ? 'ativo' : 'inativo',
        foto: funcionario.foto_url || ''
    };
}

function Usuario() {
    const [usuarioLogado, setUsuarioLogado] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [modalAberto, setModalAberto] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [erro, setErro] = useState('');
    const navigate = useNavigate();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [cargo, setCargo] = useState('atendente');
    const [status, setStatus] = useState('ativo');
    const [foto, setFoto] = useState('');

    useEffect(() => {
        const usuarioSalvo = localStorage.getItem('usuarioLogado');
        if (usuarioSalvo) 
            setUsuarioLogado(JSON.parse(usuarioSalvo));
        else 
            navigate('/login');

    }, [navigate]);

    useEffect(() => {
        async function carregarFuncionarios() {
            try {
                const resposta = await fetch('http://localhost:3000/api/funcionarios', {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                const dados = await resposta.json();

                if (!resposta.ok) {
                    setErro(dados.mensagem);
                    return;
                }

                setUsuarios(dados.map(formatarFuncionario));

            } catch (erro) {
                setErro('Não foi possível carregar os funcionários.');
            }
        }

        if (usuarioLogado?.cargo === 'Gerente')
            carregarFuncionarios();

    }, [usuarioLogado]);

    function sair() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuarioLogado');
        navigate('/login');
    }

    function limparFormulario() {
        setNome('');
        setEmail('');
        setSenha('');
        setCargo('atendente');
        setStatus('ativo');
        setFoto('');
        setErro('');
        setUsuarioEditando(null);
    }

    function abrirCadastro() {
        limparFormulario();
        setModalAberto(true);
    }

    function abrirEdicao(usuario) {
        setNome(usuario.nome);
        setEmail(usuario.email);
        setSenha('');
        setCargo(usuario.cargo);
        setStatus(usuario.status);
        setFoto(usuario.foto || '');
        setUsuarioEditando(usuario);
        setErro('');
        setModalAberto(true);
    }

    function fecharModal() {
        setModalAberto(false);
        limparFormulario();
    }

    function selecionarFoto(e) {
        const arquivo = e.target.files[0];

        if (!arquivo) 
            return;
        if (!arquivo.type.startsWith('image/')) {
            setErro('Selecione um arquivo de imagem válido.');
            return;
        }
        if (arquivo.size > 2 * 1024 * 1024) {
            setErro('A imagem deve ter no máximo 2 MB.');
            return;
        }
        const leitor = new FileReader();

        leitor.onload = () => {
            setFoto(leitor.result);
            setErro('');
        };
        leitor.readAsDataURL(arquivo);
    }

    async function salvarUsuario(e) {
        e.preventDefault();

        if (!nome || !email) {
            setErro('Preencha o nome e o e-mail.');
            return;
        }

        if (!usuarioEditando && !senha) {
            setErro('Informe uma senha inicial para o funcionário.');
            return;
        }

        const dadosFuncionario = {
            nome,
            email,
            senha,
            id_cargo: cargo === 'gerente' ? 1 : 2,
            ativo: status === 'ativo',
            foto_url: foto.startsWith('data:') ? null : foto || null
        };

        try 
        {
            const resposta = await fetch(
                usuarioEditando
                    ? `http://localhost:3000/api/funcionarios/${usuarioEditando.id_funcionario}`
                    : 'http://localhost:3000/api/funcionarios',
                {
                    method: usuarioEditando ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(dadosFuncionario)
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) 
            {
                setErro(dados.mensagem);
                return;
            }

            const funcionario = formatarFuncionario(dados.funcionario);

            if (usuarioEditando) {
                setUsuarios(usuarios.map((usuario) =>
                    usuario.id_funcionario === funcionario.id_funcionario
                        ? funcionario
                        : usuario
                ));

                if (Number(usuarioLogado.id_funcionario) === Number(funcionario.id_funcionario)) {
                    const usuarioAtualizado = {
                        ...dados.funcionario
                    };

                    setUsuarioLogado(usuarioAtualizado);
                    localStorage.setItem(
                        'usuarioLogado',
                        JSON.stringify(usuarioAtualizado)
                    );
                }
            } 
            else 
            {
                setUsuarios([...usuarios, funcionario]);
            }
            fecharModal();
        } 
        catch (erro) 
        {
            setErro('Não foi possível conectar ao servidor.');
        }
    }
    if (!usuarioLogado)
        return null;
    return (
        <div className="usuarioPage">
            <Sidebar />

            <div className="conteudo">
                <header className="cabecalho cabecalho-com-temporizador">
                    <h1>Meu perfil</h1>
                    <p>Visualize suas informações e dados da conta.</p>
                    <Temporizador />
                </header>
                <div className="perfilUsuario">
                    <div className="perfilIcone">
                        {usuarioLogado.foto_url ? (
                            <img src={usuarioLogado.foto_url} alt="Foto de perfil" />
                        ) : (
                            <UserRound size={35} />
                        )}
                    </div>
                    <div className="perfilDados">
                        <h2>{usuarioLogado.nome}</h2>
                        <p>
                            {usuarioLogado.cargo === 'Gerente' ? 'Gerente'  : 'Atendente'}
                        </p>
                    </div>
                </div>
                <div className="dadosUsuario">
                    <h2>Informações pessoais</h2>
                    <div className="dadosGrid">
                        <div className="dado">
                            <span>Nome completo</span>
                            <p>{usuarioLogado.nome}</p>
                        </div>
                        <div className="dado">
                            <span>ID do usuário</span>
                            <p>{usuarioLogado.id_funcionario}</p>
                        </div>
                        <div className="dado">
                            <span>E-mail</span>
                            <p>{usuarioLogado.email}</p>
                        </div>

                        <div className="dado">
                            <span>Cargo</span>
                            <p>{usuarioLogado.cargo}</p>
                        </div>

                        <div className="dado">
                            <span>Status da conta</span>
                            <p>{usuarioLogado.ativo ? 'Ativa' : 'Inativa'}</p>
                        </div>

                        <div className="dado">
                            <span>Data de cadastro</span>
                            {new Date(usuarioLogado.data_cadastro).toLocaleDateString('pt-BR')}
                        </div>
                    </div>
                </div>
                {usuarioLogado.cargo === 'Gerente' && (
                    <div className="gerenciamentoUsuarios">
                        <div className="cabecalhoUsuarios">
                            <div>
                                <h2>Funcionários cadastrados</h2>
                                <p>Gerencie os usuários do sistema.</p>
                            </div>
                            <button type="button" className="botaoCadastrarUsuario" onClick={abrirCadastro}>
                                <UserPlus size={18} />
                                Cadastrar funcionário
                            </button>
                        </div>
                        <table className="tabelaUsuarios">
                            <thead>
                                <tr>
                                    <th>Funcionário</th>
                                    <th>E-mail</th>
                                    <th>Cargo</th>
                                    <th>Status</th>
                                    <th>Última atualização</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map((usuario) => (
                                    <tr key={usuario.id_funcionario}>
                                        <td>
                                            <div className="usuarioTabela">
                                                {usuario.foto ? (
                                                    <img src={usuario.foto} alt="" />
                                                ) : (
                                                    <UserRound size={20} />
                                                )}
                                                <div>
                                                    <strong>{usuario.nome}</strong>
                                                    <span>ID: {usuario.id_funcionario}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{usuario.email}</td>
                                        <td>
                                            {usuario.cargo === 'gerente' ? 'Gerente' : 'Atendente'}
                                        </td>
                                        <td>
                                            <span className={ usuario.status === 'ativo' ? 'statusAtivo' : 'statusInativo'}>
                                                {usuario.status === 'ativo'  ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </td>
                                        <td>{new Date(usuario.data_cadastro).toLocaleDateString('pt-BR')}</td>
                                        <td>
                                            <button type="button" className="botaoEditarUsuario" onClick={() => abrirEdicao(usuario)} title="Editar funcionário">
                                                <Pencil size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <button type="button" className="botaoSair" onClick={sair} >
                    <LogOut size={18} />
                    Sair da conta
                </button>
            </div>
            {modalAberto && (
                <div className="fundoModalUsuario">
                    <div className="modalUsuario">
                        <div className="cabecalhoModalUsuario">
                            <div>
                                <h2>
                                    {usuarioEditando ? 'Editar funcionário'  : 'Cadastrar funcionário'}
                                </h2>
                                <p>Preencha os dados do funcionário. </p>
                            </div>
                            <button  type="button" className="fecharModalUsuario" onClick={fecharModal}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={salvarUsuario}>
                            <div className="campoFotoUsuario">
                                <div className="previewFotoUsuario">
                                    {foto ? (
                                        <img src={foto} alt="Prévia da foto" />
                                    ) : (
                                        <UserRound size={35} />
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="fotoUsuario">
                                        Foto de perfil
                                    </label>
                                    <input type="file" id="fotoUsuario" accept="image/*" onChange={selecionarFoto}/>
                                    <span>Opcional · Máximo 2 MB</span>
                                </div>
                            </div>
                            <div className="campoModalUsuario">
                                <label htmlFor="nomeUsuario">Nome completo</label>
                                <input type="text" id="nomeUsuario" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Digite o nome completo" />
                            </div>
                            <div className="campoModalUsuario">
                                <label htmlFor="emailUsuario">
                                    E-mail
                                </label>
                                <input type="email" id="emailUsuario" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Digite o e-mail"/>
                            </div>
                            <div className="campoModalUsuario">
                                <label htmlFor="senhaUsuario">
                                    {usuarioEditando ? 'Nova senha (opcional)' : 'Senha inicial'}
                                </label>
                                <input type="password" id="senhaUsuario" value={senha} onChange={(e) => setSenha(e.target.value)}
                                    placeholder={ usuarioEditando ? 'Deixe vazio para manter a senha' : 'Defina uma senha' }/>
                            </div>
                            <div className="camposDuplosUsuario">
                                <div className="campoModalUsuario">
                                    <label htmlFor="cargoUsuario">
                                        Cargo
                                    </label>
                                    <select id="cargoUsuario" value={cargo} onChange={(e) => setCargo(e.target.value)}>
                                        <option value="atendente">
                                            Atendente
                                        </option>
                                        <option value="gerente">
                                            Gerente
                                        </option>
                                    </select>
                                </div>
                                <div className="campoModalUsuario">
                                    <label htmlFor="statusUsuario">
                                        Status
                                    </label>
                                    <select id="statusUsuario" value={status} onChange={(e) => setStatus(e.target.value)} >
                                        <option value="ativo">Ativo</option>
                                        <option value="inativo">Inativo</option>
                                    </select>
                                </div>
                            </div>
                            {usuarioEditando && (
                                <div className="campoModalUsuario">
                                    <label>ID do usuário</label>
                                    <input type="text" value={usuarioEditando.id_funcionario} disabled />
                                </div>
                            )}
                            {erro && (
                                <span className="erroModalUsuario">
                                    {erro}
                                </span>
                            )}
                            <div className="acoesModalUsuario">
                                <button type="button" className="botaoCancelarUsuario" onClick={fecharModal}>
                                    Cancelar
                                </button>
                                <button type="submit" className="botaoSalvarUsuario">
                                    {usuarioEditando ? 'Salvar alterações' : 'Cadastrar funcionário'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Usuario;