import {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import './login.css';
import logo from "../../assets/imgs/logo.png";

function Login(){
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email || !senha) 
    {
        setErro('Preencha ID e senha.');
        return;
    }

    try 
    {
      const resposta = await fetch(`${import.meta.env.VITE_API_URL}/api/autenticacao/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: email,
          senha: senha
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) 
      {
        setErro(dados.mensagem);
        return;
      }
      setErro('');

      localStorage.setItem('token', dados.token);
      localStorage.setItem('usuarioLogado', JSON.stringify(dados.funcionario));

      navigate('/home');

    } 
    catch (erro) 
    {
      setErro('Não foi possível conectar ao servidor.');
    }
  }

  return(
    <div className="pagina">
       <div className="logoSorv">
        <div>
          <img src={logo} alt="Logo" width="40" height="auto" />
          <h2>Sorveteria <br />L&A</h2>
        </div>
        <div className="textoLogin">
          <h1>Mais controle para o <br/> seu negócio.</h1>
        </div>
      </div>
      <div className="identificacao">
        <form className="formLogin" onSubmit={handleSubmit}>
          <h2>Identificação</h2>
          <p>Acesse o sistema para continuar.</p>

          <label htmlFor="text">ID do usuário</label>
          <input id="text" type="text" placeholder="Digite seu ID" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="senha">Senha</label>
          <input id="senha" type="password" placeholder="Digite sua senha" value={senha} onChange={(e) => setSenha(e.target.value)}/>
          {erro && <span className="erro">{erro}</span>}

          <button type="submit"><strong>Entrar no sistema</strong></button>
          <h5>Sorvetes L&A © 2026 · Sistema de gestão</h5>
        </form>
      </div>
    </div>
  );
}

export default Login;
