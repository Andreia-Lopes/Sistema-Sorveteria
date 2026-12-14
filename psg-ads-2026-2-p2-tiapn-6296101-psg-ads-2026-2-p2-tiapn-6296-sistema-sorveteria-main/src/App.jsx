import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/login/login';
import Home from './pages/Home/Home';
import RegistrarVenda from './pages/RegistrarVenda/RegistrarVenda';
import Gestao from './pages/Gestao/Gestao';
import Produtos from './pages/produtos/Produtos';
import Estoque from './pages/estoque/estoque';
import Usuario from './pages/usuario/usuario';

function RotaProtegida({ children }) {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const token = localStorage.getItem('token');

    if (!usuario || !token)
        return <Navigate to="/login" replace />;

    return children;
}
function RotaGerente({ children }) {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const token = localStorage.getItem('token');

    if (!usuario || !token)
        return <Navigate to="/login" replace />;

    if (usuario.cargo !== 'Gerente')
        return <Navigate to="/home" replace />;

    return children;
}
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/home" element={
                    <RotaProtegida>
                        <Home />
                    </RotaProtegida>
                } />
                <Route path="/vendas" element={
                    <RotaProtegida>
                        <RegistrarVenda />
                    </RotaProtegida>
                } />
                <Route path="/produtos" element={
                    <RotaProtegida>
                        <Produtos />
                    </RotaProtegida>
                } />
                <Route path="/estoque" element={
                    <RotaProtegida>
                        <Estoque />
                    </RotaProtegida>
                } />
                <Route path="/usuario" element={
                    <RotaProtegida>
                        <Usuario />
                    </RotaProtegida>
                } />
                <Route path="/gestao" element={
                    <RotaGerente>
                        <Gestao />
                    </RotaGerente>
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default App;