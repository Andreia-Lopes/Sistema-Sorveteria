import { useEffect, useState } from "react";

import { MessageCircle, Pencil, Wallet, Search, RefreshCw } from "lucide-react";

import ModalTelefone from "./ModalTelefone";
import ModalPagamento from "./ModalPagamento";

import {
  formatarMoeda,
  formatarData,
  obterSituacao,
  gerarLinkWhatsApp,
} from "./whatsapp";

import "./ContasReceber.css";

const API = `${import.meta.env.VITE_API_URL}/api/financeiro/fiados`;

export default function ContasReceber() {
  const [pendencias, setPendencias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [pesquisa, setPesquisa] = useState("");
  const [filtro, setFiltro] = useState("TODOS");

  const [clienteEdicao, setClienteEdicao] = useState(null);
  const [fiadoPagamento, setFiadoPagamento] = useState(null);

  const [atualizacao, setAtualizacao] = useState(0);

  function atualizar(texto = "") {
    setMensagem(texto);
    setAtualizacao((anterior) => anterior + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function carregarPendencias() {
      try {
        setCarregando(true);
        setErro("");

        const resposta = await fetch(API, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
          throw new Error(
            resultado.mensagem || "Erro ao carregar as pendências.",
          );
        }

        if (!controller.signal.aborted) {
          setPendencias(resultado.pendencias);
        }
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

    carregarPendencias();

    return () => controller.abort();
  }, [atualizacao]);

  // Atualiza os dados ao retornar para o painel
  useEffect(() => {
    function aoRetornar() {
      setAtualizacao((anterior) => anterior + 1);
    }

    window.addEventListener("focus", aoRetornar);

    return () => {
      window.removeEventListener("focus", aoRetornar);
    };
  }, []);

  // Atualiza os vencimentos se a página permanecer aberta
  useEffect(() => {
    const intervalo = setInterval(() => {
      setAtualizacao((anterior) => anterior + 1);
    }, 300000);

    return () => clearInterval(intervalo);
  }, []);

  // Remove o aviso de sucesso após cinco segundos
  useEffect(() => {
    if (!mensagem) return;

    const tempo = setTimeout(() => {
      setMensagem("");
    }, 5000);

    return () => clearTimeout(tempo);
  }, [mensagem]);

  const totalPendente =
    pendencias.reduce(
      (total, item) => total + Math.round(Number(item.saldo) * 100),
      0,
    ) / 100;

  const atrasados = pendencias.filter(
    (item) => obterSituacao(item.vencimento).codigo === "ATRASADO",
  );

  const totalAtrasado =
    atrasados.reduce(
      (total, item) => total + Math.round(Number(item.saldo) * 100),
      0,
    ) / 100;

  const pendenciasFiltradas = pendencias
    .filter((item) => {
      const situacao = obterSituacao(item.vencimento);

      const termo = pesquisa.trim().toLowerCase();

      const telefone = String(item.telefone || "").replace(/\D/g, "");

      const pesquisaNumerica = termo.replace(/\D/g, "");

      const correspondePesquisa =
        item.cliente.toLowerCase().includes(termo) ||
        (pesquisaNumerica.length > 0 && telefone.includes(pesquisaNumerica));

      const correspondeFiltro =
        filtro === "TODOS" || situacao.codigo === filtro;

      return correspondePesquisa && correspondeFiltro;
    })
    .sort((a, b) => {
      const dataA = a.vencimento || "9999-12-31";
      const dataB = b.vencimento || "9999-12-31";

      return dataA.localeCompare(dataB) || a.id_venda - b.id_venda;
    });

  return (
    <section className="contas-receber">
      <div className="fiados-cabecalho">
        <div>
          <h2>Contas a receber</h2>

          <p>Acompanhe as vendas fiadas e registre pagamentos.</p>
        </div>

        <button
          type="button"
          className="fiados-atualizar"
          onClick={() => atualizar()}
          disabled={carregando}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {mensagem && (
        <div className="fiados-sucesso" role="status">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="fiados-erro" role="alert">
          {erro}
        </div>
      )}

      <div className="fiados-indicadores">
        <div className="fiados-indicador">
          <span>Total pendente</span>

          <strong>
            {carregando || erro ? "—" : formatarMoeda(totalPendente)}
          </strong>
        </div>

        <div className="fiados-indicador">
          <span>Vendas pendentes</span>

          <strong>{carregando || erro ? "—" : pendencias.length}</strong>
        </div>

        <div className="fiados-indicador fiados-alerta">
          <span>Valor em atraso</span>

          <strong>
            {carregando || erro ? "—" : formatarMoeda(totalAtrasado)}
          </strong>
        </div>
      </div>

      <div className="fiados-filtros">
        <div className="fiados-pesquisa">
          <Search size={18} />

          <input
            type="search"
            placeholder="Pesquisar cliente ou telefone"
            aria-label="Pesquisar cliente ou telefone"
            value={pesquisa}
            onChange={(event) => setPesquisa(event.target.value)}
          />
        </div>

        <select
          aria-label="Filtrar situação da dívida"
          value={filtro}
          onChange={(event) => setFiltro(event.target.value)}
        >
          <option value="TODOS">Todas as situações</option>
          <option value="ATRASADO">Em atraso</option>
          <option value="HOJE">Vence hoje</option>
          <option value="A_VENCER">A vencer</option>
          <option value="SEM_PRAZO">Sem vencimento</option>
        </select>
      </div>

      <div className="fiados-tabela-container">
        <table className="fiados-tabela">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Telefone</th>
              <th>Vencimento</th>
              <th>Saldo pendente</th>
              <th>Situação</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {carregando && (
              <tr>
                <td colSpan="6" className="fiados-vazio">
                  Carregando pendências...
                </td>
              </tr>
            )}

            {!carregando && !erro && pendenciasFiltradas.length === 0 && (
              <tr>
                <td colSpan="6" className="fiados-vazio">
                  Nenhuma pendência encontrada.
                </td>
              </tr>
            )}

            {!carregando &&
              !erro &&
              pendenciasFiltradas.map((fiado) => {
                const situacao = obterSituacao(fiado.vencimento);

                const link = gerarLinkWhatsApp(fiado);

                return (
                  <tr key={fiado.id_venda}>
                    <td>
                      <strong>{fiado.cliente}</strong>

                      <small className="fiados-id">
                        Venda #{fiado.id_venda}
                      </small>
                    </td>

                    <td>
                      <div className="fiados-telefone">
                        <span>{fiado.telefone || "Não informado"}</span>

                        <button
                          type="button"
                          className="fiados-editar"
                          onClick={() => setClienteEdicao(fiado)}
                          title="Editar telefone"
                          aria-label={`Editar telefone de ${fiado.cliente}`}
                        >
                          <Pencil size={15} />
                        </button>
                      </div>
                    </td>

                    <td>{formatarData(fiado.vencimento)}</td>

                    <td>
                      <strong>{formatarMoeda(fiado.saldo)}</strong>
                    </td>

                    <td>
                      <span className={`fiados-status ${situacao.classe}`}>
                        {situacao.texto}
                      </span>
                    </td>

                    <td>
                      <div className="fiados-acoes">
                        {link ? (
                          <a
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="fiados-whatsapp"
                            title="Entrar em contato"
                          >
                            <MessageCircle size={16} />
                            WhatsApp
                          </a>
                        ) : (
                          <small className="fiados-indisponivel">
                            Telefone inválido
                          </small>
                        )}

                        <button
                          type="button"
                          className="fiados-receber"
                          onClick={() => setFiadoPagamento(fiado)}
                        >
                          <Wallet size={16} />
                          Receber
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {clienteEdicao && (
        <ModalTelefone
          cliente={clienteEdicao}
          fechar={() => setClienteEdicao(null)}
          atualizar={atualizar}
        />
      )}

      {fiadoPagamento && (
        <ModalPagamento
          fiado={fiadoPagamento}
          fechar={() => setFiadoPagamento(null)}
          atualizar={atualizar}
        />
      )}
    </section>
  );
}
