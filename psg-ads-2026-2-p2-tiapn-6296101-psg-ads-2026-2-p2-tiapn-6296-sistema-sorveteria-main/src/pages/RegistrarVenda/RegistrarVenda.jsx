import Temporizador from '../../components/Temporizador/Temporizador';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  CheckCircle,
} from 'lucide-react';

import Sidebar from '../../components/Sidebar/Sidebar';

import './RegistrarVenda.css';
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000")
  .replace(/\/$/, "");

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatarQuantidade(valor) {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
}

function pesoInicial(produto) {
  return Math.min(0.1, Number(produto.estoque)).toFixed(3);
}

function RegistrarVenda() {
  const navigate = useNavigate();
  const nomeUsuario = 'Alex';

  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todos');
  const [pedido, setPedido] = useState([]);
  const [pagamento, setPagamento] = useState('PIX');
  const [vendaFinalizada, setVendaFinalizada] = useState(false);
  const [numeroVenda, setNumeroVenda] = useState('');

const [produtosDisponiveis, setProdutosDisponiveis] = useState([]);
  const [pesosSelecionados, setPesosSelecionados] = useState({});
const [erroProdutos, setErroProdutos] = useState("");
const [carregandoProdutos, setCarregandoProdutos] = useState(true);
const [salvando, setSalvando] = useState(false);
const [erroVenda, setErroVenda] = useState("");


  const [modalFiado, setModalFiado] = useState(false);
const [tipoCliente, setTipoCliente] = useState('existente');
const [clientesFiado, setClientesFiado] = useState([]);
const [clienteSelecionado, setClienteSelecionado] = useState('');
const [nomeCliente, setNomeCliente] = useState('');
const [telefoneCliente, setTelefoneCliente] = useState('');
const [vencimento, setVencimento] = useState("");
  const [carregandoClientes, setCarregandoClientes] = useState(false);

useEffect(() => {
  async function carregarProdutos() {
    try {
      const resposta = await fetch(`${API}/api/produtos`);
      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Não foi possível carregar os produtos.");
      }

      const produtosDoBanco = (dados.produtos || [])
        .filter((produto) => produto.ativo && Number(produto.disponivel) > 0)
        .map((produto) => ({
          ...produto,
          id: Number(produto.id_produto),
          preco: Number(produto.preco),
          estoque: Number(produto.disponivel),
          emoji: produto.categoria === 'Milk-shakes' ? '🥤' : '🍦',
          cor: 'rosa',
        }));

      setProdutosDisponiveis(produtosDoBanco);
      setErroProdutos("");
    } catch (erro) {
      setErroProdutos(erro.message);
    } finally {
      setCarregandoProdutos(false);
    }
  }

  carregarProdutos();
}, []);

  useEffect(() => {
    async function carregarClientes() {
      try {
        setCarregandoClientes(true);

        const resposta = await fetch(`${API}/api/clientes`);
        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(dados.mensagem || 'Não foi possível carregar os clientes.');
        }

        setClientesFiado(dados);
      } catch (erro) {
        setErroVenda(erro.message);
      } finally {
        setCarregandoClientes(false);
      }
    }

    carregarClientes();
  }, []);

const categorias = useMemo(
  () => [
    "Todos",
    ...new Set(produtosDisponiveis.map((produto) => produto.categoria).filter(Boolean)),
  ],
  [produtosDisponiveis],
);

  const produtosFiltrados = useMemo(() => {
    return produtosDisponiveis.filter((produto) => {
      const correspondeBusca = produto.nome
        .toLowerCase()
        .includes(busca.toLowerCase());

      const correspondeCategoria =
        categoriaSelecionada === 'Todos' ||
        produto.categoria === categoriaSelecionada;

      return correspondeBusca && correspondeCategoria;
    });
  }, [busca, categoriaSelecionada, produtosDisponiveis]);

  const totalItens = pedido.length;

  const totalPedido = pedido.reduce(
    (soma, item) => soma + item.preco * (Number(item.quantidade) || 0),
    0
  );

  function adicionarProduto(produto, quantidadeInformada = 1) {
    const quantidade = produto.modalidade === 'KG' ? Number(quantidadeInformada) : 1;
    if (!Number.isFinite(quantidade) || quantidade <= 0 || Math.round(quantidade * 1000) !== quantidade * 1000) {
      setErroVenda('Informe um peso maior que zero, usando até três casas decimais.');
      return;
    }

    const itemExistente = pedido.find(item => item.id === produto.id);
    const quantidadeTotal = Number(itemExistente?.quantidade || 0) + quantidade;
    if (quantidadeTotal > produto.estoque) {
      setErroVenda(itemExistente
        ? `A quantidade total de ${produto.nome} não pode passar de ${formatarQuantidade(produto.estoque)} ${produto.modalidade === 'KG' ? 'kg' : 'un.'}.`
        : `O estoque disponível de ${produto.nome} é ${formatarQuantidade(produto.estoque)} ${produto.modalidade === 'KG' ? 'kg' : 'un.'}.`);
      return;
    }

    setErroVenda('');
    if (itemExistente) {
      setPedido(pedidoAtual => pedidoAtual.map(item =>
        item.id === produto.id ? { ...item, quantidade: quantidadeTotal } : item
      ));
      return;
    }
    setPedido(pedidoAtual => [...pedidoAtual, { ...produto, quantidade }]);
  }

  function alterarPesoNoPedido(id, valor) {
    setPedido((pedidoAtual) => pedidoAtual.map((item) =>
      item.id === id ? { ...item, quantidade: valor } : item
    ));
  }

  function alterarQuantidade(id, variacao) {
    setPedido((pedidoAtual) =>
      pedidoAtual
        .map((item) => {
          if (item.id !== id) return item;

          const produto = produtosDisponiveis.find(
            (produtoAtual) => produtoAtual.id === id
          );

          const novaQuantidade = item.quantidade + variacao;

          if (!produto || novaQuantidade > produto.estoque) {
            return item;
          }

          return {
            ...item,
            quantidade: novaQuantidade,
          };
        })
        .filter((item) => item.quantidade > 0)
    );
  }

  function removerProduto(id) {
    setPedido((pedidoAtual) =>
      pedidoAtual.filter((item) => item.id !== id)
    );
  }

  async function finalizarVenda() {
    if (pedido.length === 0 || salvando) return;

    try {
      setSalvando(true);
      setErroVenda("");

      const pesoInvalido = pedido.some((item) => {
        if (item.modalidade !== 'KG') return false;
        const quantidade = Number(item.quantidade);
        return !Number.isFinite(quantidade) || quantidade <= 0 ||
          quantidade > item.estoque || Math.round(quantidade * 1000) !== quantidade * 1000;
      });
      if (pesoInvalido) {
        throw new Error('Confira o peso dos produtos vendidos por quilo. Use um valor maior que zero, até três casas decimais, sem ultrapassar o disponível.');
      }

      const funcionario = JSON.parse(
        localStorage.getItem("usuarioLogado") || "null",
      );
      if (!funcionario?.id_funcionario) {
        throw new Error("Não encontrei o funcionário da sessão. Saia e entre novamente.");
      }

      if (pagamento === "Fiado" && !clienteSelecionado) {
        throw new Error("Selecione um cliente para registrar a venda fiada.");
      }
      if (pagamento === "Fiado") {
        if (!vencimento) {
          throw new Error("Informe o vencimento do fiado.");
        }

        if (new Date(vencimento) <= new Date()) {
          throw new Error("O vencimento deve ser uma data futura.");
        }
      }

      if (pagamento !== "Fiado") {
        const respostaCaixa = await fetch(`${API}/api/caixa/aberto`);
        const caixa = await respostaCaixa.json().catch(() => null);

        if (!respostaCaixa.ok) {
          throw new Error(caixa?.mensagem || "Não foi possível consultar o caixa.");
        }

        if (!caixa) {
          throw new Error("Não há caixa aberto. Abra o caixa antes de registrar um pagamento.");
        }
      }

      const formaPagamento = pagamento === "Cartão" ? "CARTAO" : pagamento.toUpperCase();
      const resposta = await fetch(`${API}/api/vendas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_funcionario: Number(funcionario.id_funcionario),
          id_cliente: pagamento === "Fiado" ? Number(clienteSelecionado) : null,
          forma_pagamento: formaPagamento,
          vencimento: pagamento === "Fiado" ? vencimento : null,
          itens: pedido.map((item) => ({
            id_produto: Number(item.id),
            quantidade: Number(item.quantidade),
            unidade_venda: item.modalidade || "UN",
          })),
        }),
      });

      const dados = await resposta.json().catch(() => null);
      if (!resposta.ok) {
        throw new Error(dados?.mensagem || "O servidor não conseguiu registrar a venda.");
      }
      if (!dados?.venda?.id_venda) {
        throw new Error("O servidor respondeu, mas não retornou o ID da venda.");
      }

      setNumeroVenda(String(dados.venda.id_venda));
      setVendaFinalizada(true);
    } catch (erro) {
      setErroVenda(erro.message || "Erro ao registrar a venda.");
    } finally {
      setSalvando(false);
    }
}

  function iniciarNovaVenda() {
    setPedido([]);
    setBusca('');
    setCategoriaSelecionada('Todos');
    setPagamento('PIX');
    setClienteSelecionado('');
    setNomeCliente('');
    setTelefoneCliente('');
    setVencimento("");
    setTipoCliente('existente');
    setModalFiado(false);
    setVendaFinalizada(false);
    setErroVenda('');
  }

  async function registrarDebito() {
    try {
      let cliente;

      if (tipoCliente === 'existente') {
        cliente = clientesFiado.find(
          (item) => item.id_cliente === Number(clienteSelecionado)
        );
      } else {
        const resposta = await fetch(`${API}/api/clientes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: nomeCliente,
            telefone: telefoneCliente,
          }),
        });

        cliente = await resposta.json();

        if (!resposta.ok) {
          throw new Error(cliente.mensagem || 'Não foi possível cadastrar o cliente.');
        }

        setClientesFiado((clientes) => {
          const existe = clientes.some(
            (item) => item.id_cliente === cliente.id_cliente
          );

          return existe ? clientes : [...clientes, cliente];
        });
      }

      if (!cliente?.id_cliente) {
        throw new Error('Selecione ou cadastre um cliente válido.');
      }

      setClienteSelecionado(String(cliente.id_cliente));
      setModalFiado(false);
      setErroVenda('');
    } catch (erro) {
      setErroVenda(erro.message);
    }
  }

  return (
    <div className="registrar-venda-layout">
      <Sidebar nomeUsuario={nomeUsuario} />

      <main className="registrar-venda-conteudo">
        <header className="registrar-venda-cabecalho cabecalho-com-temporizador">
          <div>
            <h1>Registrar venda</h1>
            <p>Escolha os produtos e finalize o atendimento</p>
          </div>
          <Temporizador />
        </header>

        {vendaFinalizada ? (
          <section className="venda-finalizada">
            <div className="venda-finalizada-icone">
              <CheckCircle size={42} />
            </div>

            <h2>Venda registrada!</h2>
            <p>O atendimento foi finalizado com sucesso.</p>

            <div className="venda-finalizada-resumo">
              <div>
                <span>Número do atendimento</span>
                <strong>#{numeroVenda}</strong>
              </div>

              <div>
                <span>Forma de pagamento</span>
                <strong>{pagamento}</strong>
              </div>

              <div>
                <span>Total da venda</span>
                <strong>{formatarMoeda(totalPedido)}</strong>
              </div>
            </div>

            <button className="botao-nova-venda" onClick={iniciarNovaVenda}>
              <Plus size={18} />
              Nova venda
            </button>

            <button
              className="botao-voltar-home"
              onClick={() => navigate("/home")}
            >
              Voltar à visão geral
            </button>
          </section>
        ) : (
          <div className="registrar-venda-area">
            <section className="venda-produtos">
              <div className="venda-busca">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Buscar produto..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </div>

              <div className="venda-filtros">
                {categorias.map((categoria) => (
                  <button
                    key={categoria}
                    className={
                      categoriaSelecionada === categoria ? "filtro-ativo" : ""
                    }
                    onClick={() => setCategoriaSelecionada(categoria)}
                  >
                    {categoria}
                  </button>
                ))}
              </div>

              <div className="venda-produtos-cabecalho">
                <div>
                  <h2>Produtos disponíveis</h2>
                  <p>Selecione os produtos para adicionar ao pedido.</p>
                </div>

                <span>{produtosFiltrados.length} produtos</span>
              </div>

              {carregandoProdutos && (
                <p role="status">Carregando produtos do banco...</p>
              )}
              {erroProdutos && (
                <p role="alert" style={{ color: "#b42318" }}>
                  {erroProdutos}
                </p>
              )}

              <div className="venda-grade-produtos">
                {produtosFiltrados.map((produto) => (
                  <article className="venda-produto-card" key={produto.id}>
                    <div
                      className={`venda-produto-imagem imagem-${produto.cor}`}
                    >
                      <span>{produto.emoji}</span>

                      {produto.modalidade !== 'KG' && <button
                        type="button"
                        className="botao-adicionar-produto"
                        onClick={() => adicionarProduto(produto)}
                        disabled={produto.estoque === 0}
                        aria-label={`Adicionar ${produto.nome}`}
                      >
                        <Plus size={19} />
                      </button>}
                    </div>

                    <div className="venda-produto-informacoes">
                      <h3>{produto.nome}</h3>

                      <p>
                        Disponível: {formatarQuantidade(produto.estoque)}{" "}
                        {produto.modalidade === "KG" ? "kg" : "un."}
                      </p>

                      <strong>{formatarMoeda(produto.preco)} / {produto.modalidade === 'KG' ? 'kg' : 'un.'}</strong>
                      {produto.modalidade === 'KG' && <div className="venda-kg-controle">
                        <label htmlFor={`peso-produto-${produto.id}`}>Peso para esta venda (kg)</label>
                        <div className="venda-kg-campo">
                          <input
                            id={`peso-produto-${produto.id}`}
                            type="number"
                            min="0.001"
                            max={produto.estoque}
                            step="0.001"
                            value={pesosSelecionados[produto.id] ?? pesoInicial(produto)}
                            onChange={(evento) => setPesosSelecionados(atual => ({ ...atual, [produto.id]: evento.target.value }))}
                          />
                          <button
                            type="button"
                            aria-label={`Adicionar ${produto.nome} ao pedido pelo peso selecionado`}
                            title="Adicionar ao pedido"
                            onClick={() => adicionarProduto(produto, pesosSelecionados[produto.id] ?? pesoInicial(produto))}
                          >
                            <Plus size={15} /> <span className="venda-kg-adicionar-texto">Adicionar</span>
                          </button>
                        </div>
                      </div>}
                    </div>
                  </article>
                ))}

                {produtosFiltrados.length === 0 && (
                  <div className="venda-sem-produtos">
                    Nenhum produto encontrado.
                  </div>
                )}
              </div>
            </section>

            <aside className="pedido-atual">
              <div className="pedido-cabecalho">
                <div className="pedido-titulo">
                  <ShoppingCart size={21} />
                  <h2>Pedido atual</h2>
                </div>
                <span className="pedido-contador">{totalItens}</span>
              </div>
              <div className="pedido-lista">
                {pedido.length === 0 ? (
                  <div className="pedido-vazio">
                    <ShoppingCart size={34} />
                    <strong>Seu pedido está vazio</strong>
                    <p>Adicione produtos para iniciar o atendimento.</p>
                  </div>
                ) : (
                  pedido.map((item) => (
                    <div className="pedido-item" key={item.id}>
                      <div className="pedido-item-conteudo">
                        <strong>{item.nome}</strong>
                        <span>
                          {formatarMoeda(item.preco)} por{" "}
                          {item.modalidade === "KG" ? "kg" : "unidade"}
                        </span>

                        <div className={`pedido-controles ${item.modalidade === 'KG' ? 'pedido-controles-kg' : ''}`}>
                          {item.modalidade === 'KG' ? <input
                            className="pedido-peso-input"
                            aria-label={`Peso de ${item.nome} em kg`}
                            type="number"
                            min="0.001"
                            max={item.estoque}
                            step="0.001"
                            value={item.quantidade}
                            onChange={(evento) => alterarPesoNoPedido(item.id, evento.target.value)}
                          /> : <>
                            <button
                              onClick={() => alterarQuantidade(item.id, -1)}
                              aria-label="Diminuir quantidade"
                            >
                              <Minus size={13} />
                            </button>
                            <span>{item.quantidade}</span>
                            <button
                              onClick={() => alterarQuantidade(item.id, 1)}
                              disabled={item.quantidade >= item.estoque}
                              aria-label="Aumentar quantidade"
                            >
                              <Plus size={13} />
                            </button>
                          </>}
                        </div>

                        <button
                          className="pedido-remover"
                          onClick={() => removerProduto(item.id)}
                        >
                          <Trash2 size={13} />
                          Remover
                        </button>
                      </div>

                      <strong className="pedido-item-preco">
                        {formatarMoeda(item.preco * (Number(item.quantidade) || 0))}
                      </strong>
                    </div>
                  ))
                )}
              </div>
              <div className="pedido-total">
                <span>Total do pedido</span>
                <strong>{formatarMoeda(totalPedido)}</strong>
              </div>
              <div className="pedido-pagamento">
                <h3>Forma de pagamento</h3>

                <div className="pedido-opcoes-pagamento">
                  {["PIX", "Cartão", "Dinheiro", "Fiado"].map((opcao) => (
                    <button
                      key={opcao}
                      className={
                        pagamento === opcao ? "pagamento-selecionado" : ""
                      }
                      onClick={() => {
                        setPagamento(opcao);
                        setErroVenda("");

                        if (opcao === "Fiado") {
                          setTipoCliente("existente");
                          setClienteSelecionado("");
                          setModalFiado(true);
                        } else {
                          setClienteSelecionado("");
                          setModalFiado(false);
                        }
                      }}
                    >
                      {opcao}
                    </button>
                  ))}
                </div>
              </div>
              {erroVenda && (
                <p role="alert" style={{ color: "#b42318" }}>
                  {erroVenda}
                </p>
              )}
              <button
                className="botao-finalizar-venda"
                onClick={finalizarVenda}
                disabled={pedido.length === 0 || salvando}
              >
                {salvando ? "Salvando venda..." : "Finalizar venda"}
              </button>
            </aside>
          </div>
        )}
      </main>
      {modalFiado && (
        <div className="modal-overlay">
          <div className="modal-conteudo">
            <h2>Venda fiada</h2>

            <div className="fiado-tipo-cliente">
              <button
                className={tipoCliente === "existente" ? "ativo" : ""}
                onClick={() => setTipoCliente("existente")}
              >
                Cliente cadastrado
              </button>

              <button
                className={tipoCliente === "novo" ? "ativo" : ""}
                onClick={() => setTipoCliente("novo")}
              >
                Novo cliente
              </button>
            </div>

            {tipoCliente === "existente" ? (
              <div>
                <label>Selecionar cliente</label>

                <select
                  value={clienteSelecionado}
                  onChange={(e) => setClienteSelecionado(e.target.value)}
                >
                  <option value="">Selecione um cliente</option>

                  {clientesFiado.map((cliente) => (
                    <option key={cliente.id_cliente} value={cliente.id_cliente}>
                      {cliente.nome}
                    </option>
                  ))}
                </select>

                {carregandoClientes && <p>Carregando clientes...</p>}

                {!carregandoClientes && clientesFiado.length === 0 && (
                  <p>Nenhum cliente cadastrado.</p>
                )}
              </div>
            ) : (
              <div>
                <label>Nome do cliente</label>
                <input
                  type="text"
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  placeholder="Nome completo"
                />

                <label>Telefone</label>
                <input
                  type="tel"
                  value={telefoneCliente}
                  onChange={(e) => setTelefoneCliente(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>
            )}

            <div className="fiado-vencimento">
              <label htmlFor="vencimento">Data e horário de vencimento</label>

              <input
                id="vencimento"
                type="datetime-local"
                value={vencimento}
                onChange={(e) => setVencimento(e.target.value)}
                required
              />
            </div>

            <div className="fiado-total">
              <span>Valor desta venda:</span>
              <strong>{formatarMoeda(totalPedido)}</strong>
            </div>

            <button
              onClick={registrarDebito}
              disabled={
                carregandoClientes ||
                (tipoCliente === "existente"
                  ? !clienteSelecionado
                  : !nomeCliente.trim())
              }
            >
              Confirmar cliente
            </button>

            <button
              onClick={() => {
                setModalFiado(false);
                setPagamento("PIX");
                setClienteSelecionado("");
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RegistrarVenda;
