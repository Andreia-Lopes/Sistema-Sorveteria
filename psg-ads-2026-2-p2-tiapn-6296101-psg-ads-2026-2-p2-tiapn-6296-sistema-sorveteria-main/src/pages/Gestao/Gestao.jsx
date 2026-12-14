import { useState, useEffect } from "react";
import EnviarRelatorio from "../../components/EnviarRelatorio/EnviarRelatorio";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Smartphone,
  CreditCard,
  Banknote,
  Plus,
  X,
  Printer,
} from "lucide-react";

import Sidebar from "../../components/Sidebar/Sidebar";

import "./Gestao.css";

const API = `${import.meta.env.VITE_API_URL}/api/financeiro`;

function dataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

async function buscarDados(rota, signal) {
 const resposta = await fetch(`${API}${rota}`, {
   signal,
   headers: {
     Authorization: `Bearer ${localStorage.getItem("token")}`,
   },
 });

  if (!resposta.ok) {
    throw new Error("Erro ao consultar a API financeira.");
  }

  return resposta.json();
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(data) {
  return data.toLocaleDateString("pt-BR");
}


function Gestao() {
  const nomeUsuario = "Alex";

  const [resumo, setResumo] = useState(null);
  const [despesas, setDespesas] = useState([]);
  const [fiados, setFiados] = useState({
    total_pendente: 0,
    pendencias: [],
  });

  const [erro, setErro] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [categoria, setCategoria] = useState("");
  const [forma, setForma] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erroDespesa, setErroDespesa] = useState("");
  const [atualizacao, setAtualizacao] = useState(0);
  const [mesRelatorio, setMesRelatorio] = useState(
    dataISO(new Date()).slice(0, 7),
  );

  const [relatorio, setRelatorio] = useState(null);
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(false);
  const [erroRelatorio, setErroRelatorio] = useState("");
  const [clienteEdicao, setClienteEdicao] = useState(null);
  
  useEffect(() => {
    const controller = new AbortController();

    async function carregarDados() {
      try {
        const hoje = new Date();
        const amanha = new Date(hoje);

        amanha.setDate(amanha.getDate() + 1);

        const inicio = dataISO(hoje);
        const fim = dataISO(amanha);
        const periodo = `?inicio=${inicio}&fim=${fim}`;

        const [resultado, listaDespesas, listaFiados, listaCategorias] =
          await Promise.all([
            buscarDados(`/resumo${periodo}`, controller.signal),
            buscarDados(`/despesas${periodo}`, controller.signal),
            buscarDados("/fiados", controller.signal),
            buscarDados("/categorias-despesas", controller.signal),
          ]);

        setResumo(resultado);

        setDespesas(
          listaDespesas.map((despesa) => ({
            ...despesa,
            id: despesa.id_despesa,
            data: new Date(despesa.data_hora),
          })),
        );

        setFiados(listaFiados);
        setCategorias(listaCategorias);
      } catch (erro) {
        if (erro.name !== "AbortError") {
          setErro(erro.message);
        }
      }
    }

    carregarDados();

    return () => controller.abort();
  }, [atualizacao]);
useEffect(() => {
  if (!mesRelatorio) return;

  const controller = new AbortController();

  async function carregarRelatorio() {
    setCarregandoRelatorio(true);
    setErroRelatorio("");
    setRelatorio(null);

    try {
      const [ano, mes] = mesRelatorio.split("-").map(Number);

      const inicio = dataISO(new Date(ano, mes - 1, 1));
      const fim = dataISO(new Date(ano, mes, 1));

      const resultado = await buscarDados(
        `/resumo?inicio=${inicio}&fim=${fim}`,
        controller.signal,
      );

      setRelatorio(resultado);
    } catch (erro) {
      if (erro.name !== "AbortError") {
        setErroRelatorio(erro.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setCarregandoRelatorio(false);
      }
    }
  }

  carregarRelatorio();

  return () => controller.abort();
}, [mesRelatorio, atualizacao]);
  const entradas = resumo?.total_recebido ?? 0;
  const totalDespesas = resumo?.total_despesas ?? 0;
  const saldo = resumo?.saldo ?? 0;
  const ticketMedio = resumo?.ticket_medio ?? 0;

  const movimentacoesFiado = [...fiados.pendencias]
    .reverse()
    .slice(0, 5)
    .map((item) => ({
      id: item.id_venda,
      cliente: item.cliente,
      data: item.data_hora,
      valor: item.saldo,
    }));

  const pagamentos = [
    {
      nome: "PIX",
      valor: resumo?.pagamentos?.pix ?? 0,
      icone: Smartphone,
      classe: "pix",
    },
    {
      nome: "Cartão",
      valor: resumo?.pagamentos?.cartao ?? 0,
      icone: CreditCard,
      classe: "cartao",
    },
    {
      nome: "Dinheiro",
      valor: resumo?.pagamentos?.dinheiro ?? 0,
      icone: Banknote,
      classe: "dinheiro",
    },
  ];
  
function abrirModal() {
  setDescricao("");
  setValor("");
  setCategoria("");
  setForma("");
  setErroDespesa("");
  setModalAberto(true);
}

function fecharModal() {
  setModalAberto(false);
  setDescricao("");
  setValor("");
  setCategoria("");
  setForma("");
  setErroDespesa("");
}

async function salvarDespesa(event) {
  event.preventDefault();

  if (salvando) return;

  setSalvando(true);
  setErroDespesa("");

  try {
    const usuario = JSON.parse(localStorage.getItem("usuarioLogado") || "null");

    if (!usuario?.id_funcionario) {
      throw new Error("Faça login para registrar uma despesa.");
    }

    const novaDespesa = {
      id_categoria_despesa: Number(categoria),
      id_funcionario: usuario.id_funcionario,
      descricao: descricao.trim(),
      valor: valor.replace(",", "."),
      forma: forma,
    };

    const resposta = await fetch(`${API}/despesas`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(novaDespesa),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.mensagem || "Erro ao registrar despesa.");
    }

    fecharModal();

    // Solicita novamente os dados atualizados
    setAtualizacao((anterior) => anterior + 1);
  } catch (erro) {
    setErroDespesa(erro.message);
  } finally {
    setSalvando(false);
  }
}

  
  

  function imprimirResumo() {
    window.print();
  }
if (erro || !resumo) {
  return (
    <div className="gestao-layout">
      <Sidebar nomeUsuario={nomeUsuario} />

      <main className="gestao-conteudo gestao-carregamento">
        {erro ? (
          <div className="gestao-estado" role="alert">
            <h2>Não foi possível carregar os dados</h2>

            <p>Verifique a conexão com o servidor.</p>

            <button type="button" onClick={() => window.location.reload()}>
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="gestao-estado" role="status" aria-live="polite">
            <div className="gestao-spinner" aria-hidden="true" />

            <h2>Carregando informações financeiras</h2>

            <p>Aguarde enquanto consultamos os dados.</p>
          </div>
        )}
      </main>
    </div>
  );
}
  return (
    <div className="gestao-layout">
      <Sidebar nomeUsuario={nomeUsuario} />

      <main className="gestao-conteudo">
        <header className="gestao-cabecalho">
          <div className="gestao-cabecalho-texto">
            <h1>Gestão Financeira</h1>
            <p>Uma visão clara das entradas e saídas do dia.</p>
          </div>

          <div className="gestao-cabecalho-acoes">
            <button className="botao-registrar-despesa" onClick={abrirModal}>
              <Plus size={17} />
              Registrar despesa
            </button>
          </div>
        </header>

        {/* Primeira linha: indicadores */}
        <section className="gestao-indicadores">
          <article className="gestao-indicador">
            <div className="indicador-topo">
              <span>Entradas do dia</span>
              <div className="indicador-icone indicador-verde">
                <TrendingUp size={19} />
              </div>
            </div>

            <strong>{formatarMoeda(entradas)}</strong>
            <p>Pagamentos recebidos</p>
          </article>

          <article className="gestao-indicador">
            <div className="indicador-topo">
              <span>Despesas do dia</span>
              <div className="indicador-icone indicador-rosa">
                <TrendingDown size={19} />
              </div>
            </div>

            <strong>{formatarMoeda(totalDespesas)}</strong>
            <p>{despesas.length} despesas registradas</p>
          </article>

          <article className="gestao-indicador">
            <div className="indicador-topo">
              <span>Ticket médio</span>
              <div className="indicador-icone indicador-amarelo">
                <Receipt size={19} />
              </div>
            </div>

            <strong>{formatarMoeda(ticketMedio)}</strong>
            <p>Média por atendimento</p>
          </article>
        </section>

        {/* Segunda linha: saldo, receitas e vendas fiadas */}
        <section className="gestao-resumo">
          <article className="gestao-saldo">
            <div className="saldo-icone">
              <Wallet size={20} />
            </div>

            <span className="saldo-legenda">Saldo do dia</span>
            <strong>{formatarMoeda(saldo)}</strong>

            <div className="saldo-detalhes">
              <span>Entradas: {formatarMoeda(entradas)}</span>
              <span>Despesas: {formatarMoeda(totalDespesas)}</span>
            </div>

            <div className="saldo-data">
              Referência: {formatarData(new Date())}
            </div>
          </article>

          <article className="gestao-receitas">
            <div className="receitas-cabecalho">
              <div>
                <h2>Receitas por pagamento</h2>
                <p>Distribuição das vendas do dia</p>
              </div>
            </div>

            <div className="receitas-lista">
              {pagamentos.map((pagamento) => {
                const Icone = pagamento.icone;
                const percentual =
                  entradas > 0 ? (pagamento.valor / entradas) * 100 : 0;

                return (
                  <div className="receita-item" key={pagamento.nome}>
                    <div className="receita-informacoes">
                      <div className={`receita-icone ${pagamento.classe}`}>
                        <Icone size={15} />
                      </div>

                      <span>{pagamento.nome}</span>
                      <strong>{formatarMoeda(pagamento.valor)}</strong>
                    </div>

                    <div className="receita-barra">
                      <div
                        className={`receita-barra-preenchimento ${pagamento.classe}`}
                        style={{ width: `${percentual}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="gestao-fiados">
            <div className="fiados-topo">
              <span>Vendas fiadas</span>
              <div className="indicador-icone indicador-amarelo">
                <Banknote size={19} />
              </div>
            </div>
            <strong>{formatarMoeda(fiados.total_pendente)}</strong>
            <p>Valores pendentes de recebimento</p>
            <div className="fiados-lista">
              <h3>Últimos lançamentos</h3>

              {movimentacoesFiado.map((item, index) => (
                <div className="fiado-item" key={index}>
                  <div>
                    <strong>{item.cliente}</strong>
                    <span>{formatarData(new Date(item.data))}</span>
                  </div>

                  <strong>{formatarMoeda(Number(item.valor))}</strong>
                </div>
              ))}
              {movimentacoesFiado.length === 0 && (
                <p>Nenhuma venda fiada foi registrada.</p>
              )}
            </div>
          </article>
        </section>

        {/* Terceira linha: despesas em toda a largura */}
        <section className="gestao-despesas">
          <div className="despesas-cabecalho">
            <div>
              <h2>Despesas registradas</h2>
              <p>Organização para fechar o dia com tranquilidade</p>
            </div>

            <button className="botao-imprimir-resumo" onClick={imprimirResumo}>
              <Printer size={16} />
              Imprimir resumo
            </button>
          </div>

          <div className="despesas-tabela-container">
            <table className="despesas-tabela">
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Data</th>
                  <th>Valor</th>
                  <th>Tipo</th>
                </tr>
              </thead>

              <tbody>
                {despesas.length > 0 ? (
                  despesas.map((despesa) => (
                    <tr key={despesa.id}>
                      <td className="despesa-descricao">{despesa.descricao}</td>

                      <td>{formatarData(despesa.data)}</td>

                      <td className="despesa-valor">
                        {formatarMoeda(despesa.valor)}
                      </td>

                      <td>
                        <span className="despesa-tipo">
                          <TrendingDown size={13} />
                          Saída
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="despesas-vazias">
                      Nenhuma despesa registrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="gestao-relatorio">
          <div className="relatorio-cabecalho">
            <div>
              <h2>Relatório financeiro mensal</h2>
              <p>Acompanhe o desempenho financeiro do negócio.</p>
            </div>

            <div className="relatorio-filtro">
              <label htmlFor="mes-relatorio">Mês de referência</label>

              <input
                id="mes-relatorio"
                type="month"
                value={mesRelatorio}
                max={dataISO(new Date()).slice(0, 7)}
                onChange={(event) => {
                  if (event.target.value) {
                    setMesRelatorio(event.target.value);
                  }
                }}
              />
              <EnviarRelatorio
                mes={mesRelatorio}
                desabilitado={
                  carregandoRelatorio || !relatorio || Boolean(erroRelatorio)
                }
              />
            </div>
          </div>

          {carregandoRelatorio && <p>Carregando relatório...</p>}

          {erroRelatorio && <p role="alert">{erroRelatorio}</p>}

          {relatorio && !carregandoRelatorio && (
            <>
              <div className="relatorio-indicadores">
                <article>
                  <span>Faturamento bruto</span>
                  <strong>{formatarMoeda(relatorio.faturamento)}</strong>
                </article>

                <article>
                  <span>Total recebido</span>
                  <strong>{formatarMoeda(relatorio.total_recebido)}</strong>
                </article>

                <article>
                  <span>Vendas realizadas</span>
                  <strong>{relatorio.quantidade_vendas}</strong>
                </article>

                <article>
                  <span>Ticket médio</span>
                  <strong>{formatarMoeda(relatorio.ticket_medio)}</strong>
                </article>
              </div>

              <div className="relatorio-detalhamento">
                <h3>Detalhamento financeiro</h3>

                <table className="relatorio-tabela">
                  <tbody>
                    <tr>
                      <td>Custo dos produtos vendidos</td>
                      <td>{formatarMoeda(relatorio.custo_vendas)}</td>
                    </tr>

                    <tr>
                      <td>Perdas de estoque</td>
                      <td>{formatarMoeda(relatorio.perdas)}</td>
                    </tr>

                    <tr>
                      <td>Compras de estoque</td>
                      <td>{formatarMoeda(relatorio.compras_estoque)}</td>
                    </tr>

                    <tr>
                      <td>Despesas operacionais</td>
                      <td>{formatarMoeda(relatorio.despesas_operacionais)}</td>
                    </tr>

                    <tr>
                      <td>Saldo de caixa do período</td>
                      <td>{formatarMoeda(relatorio.saldo)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="relatorio-resultado">
                <span>Resultado financeiro apurado</span>

                <strong>{formatarMoeda(relatorio.lucro_liquido)}</strong>

                <p>
                  {relatorio.lucro_liquido > 0
                    ? "Lucro"
                    : relatorio.lucro_liquido < 0
                      ? "Prejuízo"
                      : "Equilíbrio financeiro"}
                </p>
              </div>
            </>
          )}
        </section>
      </main>

      {modalAberto && (
        <div className="gestao-modal-overlay" onClick={fecharModal}>
          <div
            className="gestao-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-despesa"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="gestao-modal-cabecalho">
              <h2 id="titulo-modal-despesa">Registrar despesa</h2>

              <button
                type="button"
                className="botao-fechar-modal"
                onClick={fecharModal}
                aria-label="Fechar modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={salvarDespesa}>
              <div className="gestao-modal-campos">
                <label htmlFor="descricao-despesa">Descrição</label>

                <input
                  id="descricao-despesa"
                  type="text"
                  placeholder="Ex.: Compra de embalagens"
                  value={descricao}
                  onChange={(event) => setDescricao(event.target.value)}
                  required
                  maxLength={100}
                />

                <label htmlFor="valor-despesa">Valor (R$)</label>

                <input
                  id="valor-despesa"
                  type="number"
                  placeholder="0,00"
                  value={valor}
                  onChange={(event) => setValor(event.target.value)}
                  min="0.01"
                  step="0.01"
                  required
                />

                <label htmlFor="categoria-despesa">Categoria</label>

                <select
                  id="categoria-despesa"
                  value={categoria}
                  onChange={(event) => setCategoria(event.target.value)}
                  required
                >
                  <option value="">Selecione uma categoria</option>

                  {categorias.map((item) => (
                    <option
                      key={item.id_categoria_despesa}
                      value={item.id_categoria_despesa}
                    >
                      {item.nome}
                    </option>
                  ))}
                </select>

                <label htmlFor="forma-despesa">Forma de pagamento</label>

                <select
                  id="forma-despesa"
                  value={forma}
                  onChange={(event) => setForma(event.target.value)}
                  required
                >
                  <option value="">Selecione uma forma de pagamento</option>
                  <option value="PIX">PIX</option>
                  <option value="CARTAO">Cartão</option>
                  <option value="DINHEIRO">Dinheiro</option>
                </select>

                {erroDespesa && (
                  <p role="alert" style={{ color: "#b91c1c" }}>
                    {erroDespesa}
                  </p>
                )}

                <p className="gestao-modal-ajuda">
                  A despesa será descontada do saldo do dia.
                </p>
              </div>

              <div className="gestao-modal-acoes">
                <button
                  type="button"
                  className="botao-cancelar-despesa"
                  onClick={fecharModal}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="botao-salvar-despesa"
                  disabled={salvando}
                >
                  {salvando ? "Salvando..." : "Salvar despesa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Gestao;
