import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  House,
  ShoppingCart,
  Package,
  Database,
  UsersRound,
  UserRound,
  LogOut,
} from 'lucide-react';

import logo from '../../assets/imgs/logo.png';
import './Sidebar.css';

const itensMenu = [
  { nome: 'Painel', caminho: '/home', icone: House },
  { nome: 'Vendas', caminho: '/vendas', icone: ShoppingCart },
  { nome: 'Produtos', caminho: '/produtos', icone: Package },
  { nome: 'Estoque', caminho: '/estoque', icone: Database },
  { nome: 'Gestão', caminho: '/gestao', icone: UsersRound },
];

function Sidebar() {
  const navigate = useNavigate();
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [fotoUsuario, setFotoUsuario] = useState('');
  const [cargoUsuario, setCargoUsuario] = useState('');
    useEffect(() => {
    const usuarioSalvo = localStorage.getItem('usuarioLogado');

    if (usuarioSalvo) 
    {
        const usuario = JSON.parse(usuarioSalvo);
        setNomeUsuario(usuario.nome);
        setFotoUsuario(usuario.foto || '');
        setCargoUsuario(usuario.cargo);
    }
    }, []);

  function sairDoSistema() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuarioLogado');
    navigate('/login');
  }

  return (
    <aside className="sidebar">
      <NavLink
        to="/home"
        className="sidebar-marca"
        aria-label="Sorvetes L&A — página inicial"
      >
        <img
          src={logo}
          alt=""
          className="sidebar-logo"
        />

        <span className="sidebar-nome">
          Sorvetes
          <br />
          L&amp;A
        </span>
      </NavLink>

      <nav className="sidebar-menu" aria-label="Menu principal">
        {itensMenu.filter(({ nome }) => nome !== 'Gestão' || cargoUsuario === 'Gerente').map(({ nome, caminho, icone: Icone }) => (
          <NavLink
            key={caminho}
            to={caminho}
            className={({ isActive }) =>
              isActive
                ? 'sidebar-link sidebar-link--ativo'
                : 'sidebar-link'
              } >
            <Icone size={20} strokeWidth={1.7} aria-hidden="true" />
            <span>{nome}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-rodape">
        <NavLink to="/usuario" className="sidebar-usuario">
          {fotoUsuario ? (
              <img src={fotoUsuario} alt="Foto do usuário" className="sidebar-foto"/>
          ) : (
              <UserRound size={20} strokeWidth={1.7} aria-hidden="true" />
          )}
          <div className="sidebar-dados">
              <span>Usuário</span>
              <span>{nomeUsuario}</span>
          </div>
      </NavLink>

        <button
          type="button"
          className="sidebar-sair"
          onClick={sairDoSistema}
        >
          <LogOut
            size={21}
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <span>Sair do sistema</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;