import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import PrevisaoTempo from "../../components/PrevisaoTempo/PrevisaoTempo";
import ContasReceber from "../../components/Fiados/ContasReceber";
import {
  Plus,
  ChartNoAxesCombined,
  ShoppingCart,
  Package,
  TriangleAlert,
  ChevronRight,
} from "lucide-react";

import Sidebar from "../../components/Sidebar/Sidebar";
import Temporizador from "../../components/Temporizador/Temporizador";

import "./Home.css";

import { produtos } from "./homeData";

const API = `${import.meta.env.VITE_API_URL}/api/financeiro`;

// Formata a data para as consultas ao backend
function dataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

// Formatação monetária
function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// Consulta a API financeira
async function buscarDados(rota, signal) {
  const resposta = await fetch(`${API}${rota}`, {
    signal,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!resposta.ok) {
    throw new Error("Não foi possível consultar os dados financeiros.");
  }

  return resposta.json();
}

// Gera os últimos sete dias, incluindo hoje
function gerarPeriodo() {
  const hoje = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const data = new Date(hoje);
    data.setDate(hoje.getDate() - (6 - index));

    const proximoDia = new Date(data);
    proximoDia.setDate(data.getDate() + 1);

    return {
      inicio: dataISO(data),
      fim: dataISO(proximoDia),
      dia: data
        .toLocaleDateString("pt-BR", {
          weekday: "short",
        })
        .replace(".", ""),
      dataCompleta: data.toLocaleDateString("pt-BR"),
    };
  });
}

function Home() {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado") || "null");

  const nomeUsuario = usuario?.nome || "Usuário";
  const ehGerente = usuario?.cargo === "Gerente";

  const [resumo, setResumo] = useState(null);
  const [dadosGrafico, setDadosGrafico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  // Consulta os indicadores e o gráfico
  useEffect(() => {
    const controller = new AbortController();

    async function carregarFinanceiro() {
      try {
        const periodo = gerarPeriodo();

        const resultados = await Promise.all(
          periodo.map(async (item) => {
            const resultado = await buscarDados(
              `/painel?inicio=${item.inicio}&fim=${item.fim}`,
              controller.signal,
            );

            return {
              ...item,
              valor: Number(resultado.faturamento),
              quantidade: Number(resultado.quantidade_vendas),
            };
          }),
        );

        if (controller.signal.aborted) return;

        setDadosGrafico(resultados);

        // O último elemento corresponde ao dia atual
        setResumo(resultados[resultados.length - 1]);
      } catch (erro) {
        if (erro.name !== "AbortError") {
          setErro(erro.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false);
        }
      }
    }

    // Consulta e consolida as dívidas por cliente

    carregarFinanceiro();

    return () => controller.abort();
  }, []);

  // Indicadores financeiros do dia
  const valorVendasDia = resumo?.valor ?? 0;
  const quantidadeVendas = resumo?.quantidade ?? 0;

  // Estoque: mantém a implementação original
  const produtosEstoqueBaixo = produtos.filter(
    (produto) => produto.estoque <= produto.estoqueMinimo,
  );

  // Define automaticamente a escala do gráfico
  const maiorFaturamento = Math.max(
    0,
    ...dadosGrafico.map((item) => item.valor),
  );

  const intervaloGrafico = Math.max(
    250,
    Math.ceil(maiorFaturamento / 400) * 100,
  );

  const limiteGrafico = intervaloGrafico * 4;

  const valoresEixo = [
    limiteGrafico,
    intervaloGrafico * 3,
    intervaloGrafico * 2,
    intervaloGrafico,
    0,
  ];

  return (
    <div className="home-layout">
      <Sidebar nomeUsuario={nomeUsuario} />

      <main className="home-conteudo">
        {/* CABEÇALHO */}
        <header className="home-cabecalho">
          <div className="home-apresentacao">
            <h1>Painel</h1>
            <p>Acompanhe as principais informações do seu negócio.</p>
          </div>

          <Temporizador />

          <Link to="/vendas" className="home-registrar-venda">
            <Plus size={19} aria-hidden="true" />
            Registrar venda
          </Link>
        </header>

        {erro && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {erro}
          </p>
        )}
        {/* INDICADORES */}
        <section className="home-indicadores">
          <div className="home-card home-card-verde">
            <div className="home-card-icone">
              <ChartNoAxesCombined size={22} />
            </div>

            <div className="home-card-conteudo">
              <span>Vendas do dia</span>

              <h2>
                {carregando || erro ? "—" : formatarMoeda(valorVendasDia)}
              </h2>

              <p>Faturamento bruto de hoje</p>
            </div>
          </div>

          <div className="home-card home-card-rosa">
            <div className="home-card-icone">
              <ShoppingCart size={22} />
            </div>

            <div className="home-card-conteudo">
              <span>Vendas realizadas</span>

              <h2>{carregando || erro ? "—" : quantidadeVendas}</h2>

              <p>Vendas cadastradas hoje</p>
            </div>
          </div>

          <Link to="/estoque" className="home-card home-card-amarelo">
            <div className="home-card-icone">
              <Package size={22} />
            </div>

            <div className="home-card-conteudo">
              <span>Estoque em atenção</span>
              <h2>{produtosEstoqueBaixo.length} itens</h2>
              <p>Produtos com estoque baixo</p>
            </div>

            <ChevronRight className="home-card-seta" size={20} />
          </Link>
        </section>

        {/* GRÁFICO E ESTOQUE */}
        <section className="home-painel">
          {/* GRÁFICO DE VENDAS */}
          <div className="home-grafico home-bloco">
            <h2>Vendas dos últimos 7 dias</h2>

            {carregando && (
              <p className="home-sem-alertas">Carregando faturamento...</p>
            )}

            {erro && (
              <p className="home-sem-alertas">
                Dados financeiros indisponíveis.
              </p>
            )}

            {!carregando && !erro && (
              <div className="grafico-area">
                <div className="grafico-valores">
                  {valoresEixo.map((valor) => (
                    <span key={valor}>
                      {valor.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                        maximumFractionDigits: 0,
                      })}
                    </span>
                  ))}
                </div>

                <div className="grafico-conteudo">
                  <div className="grafico-linhas">
                    {valoresEixo.map((valor) => (
                      <span key={valor}></span>
                    ))}
                  </div>

                  <div className="grafico-barras">
                    {dadosGrafico.map((item, index) => {
                      const altura = (item.valor / limiteGrafico) * 100;

                      return (
                        <div className="grafico-coluna" key={item.inicio}>
                          <div
                            className="grafico-barra-container"
                            style={{
                              "--altura-barra": `${altura}%`,
                            }}
                          >
                            <div
                              className={`grafico-barra ${
                                index === dadosGrafico.length - 1
                                  ? "barra-destaque"
                                  : ""
                              }`}
                              style={{
                                height: `${altura}%`,
                                minHeight: item.valor === 0 ? 0 : undefined,
                              }}
                            ></div>

                            <div className="grafico-tooltip">
                              <strong>{item.dataCompleta}</strong>

                              <span>{formatarMoeda(item.valor)}</span>
                            </div>
                          </div>

                          <span>{item.dia}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ESTOQUE BAIXO */}
          <div className="home-estoque home-bloco">
            <div className="home-bloco-titulo">
              <h2>Produtos com estoque baixo</h2>

              <Link to="/estoque" aria-label="Ver estoque">
                <ChevronRight size={20} />
              </Link>
            </div>

            <div className="home-alertas">
              {produtosEstoqueBaixo.map((produto, index) => (
                <div className="home-alerta-produto" key={produto.id}>
                  <div className={`produto-imagem produto-cor-${index + 1}`}>
                    <Package size={25} />
                  </div>

                  <div className="produto-detalhes">
                    <strong>{produto.nome}</strong>
                    <span>{produto.estoque} unidades</span>
                  </div>

                  <TriangleAlert className="produto-alerta-icone" size={18} />
                </div>
              ))}

              {produtosEstoqueBaixo.length === 0 && (
                <p className="home-sem-alertas">
                  Nenhum produto com estoque baixo.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ÚLTIMAS VENDAS */}
        <section className="home-vendas home-bloco">
          <div className="home-bloco-titulo">
            <h2>Últimas vendas</h2>

            <Link to="/vendas" className="home-ver-todas">
              Ver todas
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="home-tabela-container">
            <table className="home-tabela">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Data e hora</th>
                  <th>Itens</th>
                  <th>Cliente</th>
                  <th>Valor</th>
                  <th>Forma de pagamento</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td colSpan="6" className="home-fiado-vazio">
                    Aguardando integração do módulo de vendas.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* CONTROLE DE FIADOS */}
        <ContasReceber />

        {/* PREVISÃO METEOROLÓGICA: fica abaixo dos dados de vendas e estoque */}
        {ehGerente && <PrevisaoTempo />}
      </main>
    </div>
  );
}

export default Home;
