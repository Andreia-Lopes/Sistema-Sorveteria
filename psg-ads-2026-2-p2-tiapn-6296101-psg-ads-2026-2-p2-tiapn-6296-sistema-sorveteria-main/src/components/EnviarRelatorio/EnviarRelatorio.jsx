import { useState } from "react";

import {
  Mail,
  Send,
  X,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import "./EnviarRelatorio.css";

const API = `${import.meta.env.VITE_API_URL}/api/email/relatorio`;

export default function EnviarRelatorio({ mes, desabilitado = false }) {
  const [modalAberto, setModalAberto] = useState(false);

  const [enviando, setEnviando] = useState(false);

  const [erro, setErro] = useState("");

  const [sucesso, setSucesso] = useState("");

  function formatarMes(referencia) {
    if (!referencia) return "";

    const [ano, numeroMes] = referencia.split("-").map(Number);

    const data = new Date(ano, numeroMes - 1, 1);

    const nome = data.toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    });

    return nome.charAt(0).toUpperCase() + nome.slice(1);
  }

  function abrirModal() {
    setErro("");
    setSucesso("");
    setModalAberto(true);
  }

  function fecharModal() {
    if (enviando) return;

    setModalAberto(false);
    setErro("");
    setSucesso("");
  }

  async function enviarEmail() {
    if (!mes || enviando || sucesso) return;

    setEnviando(true);
    setErro("");

    try {
      const resposta = await fetch(API, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },

        body: JSON.stringify({
          mes,
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao enviar relatório.");
      }

      setSucesso("O serviço de e-mail aceitou o relatório para envio.");
    } catch (erro) {
      setErro(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="email-botao-abrir"
        onClick={abrirModal}
        disabled={!mes || desabilitado}
      >
        <Mail size={17} />
        Enviar por e-mail
      </button>

      {modalAberto && (
        <div className="email-fundo">
          <div
            className="email-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-titulo"
          >
            <div className="email-modal-topo">
              <h2 id="email-titulo">Enviar relatório</h2>

              <button
                type="button"
                className="email-fechar"
                onClick={fecharModal}
                disabled={enviando}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            {!sucesso && (
              <>
                <p className="email-descricao">
                  Confirme o envio do relatório financeiro mensal para o
                  endereço de e-mail configurado no sistema.
                </p>

                <div className="email-referencia">
                  <Mail size={25} />

                  <div>
                    <span>Mês de referência</span>

                    <strong>{formatarMes(mes)}</strong>
                  </div>
                </div>

                <div className="email-conteudo">
                  <h3>Informações incluídas</h3>

                  <ul>
                    <li>Faturamento bruto</li>
                    <li>Quantidade de vendas</li>
                    <li>Ticket médio</li>
                    <li>Recebimentos por pagamento</li>
                    <li>Custos e perdas de estoque</li>
                    <li>Despesas operacionais</li>
                    <li>Saldo financeiro</li>
                    <li>Resultado líquido</li>
                  </ul>
                </div>
              </>
            )}

            {erro && (
              <div className="email-erro" role="alert">
                <AlertCircle size={20} />
                <span>{erro}</span>
              </div>
            )}

            {sucesso && (
              <div className="email-sucesso" role="status">
                <CheckCircle size={42} />

                <h3>Envio solicitado</h3>

                <p>{sucesso}</p>

                <p>Relatório de {formatarMes(mes)}.</p>
              </div>
            )}

            <div className="email-acoes">
              <button
                type="button"
                className="email-cancelar"
                onClick={fecharModal}
                disabled={enviando}
              >
                {sucesso ? "Fechar" : "Cancelar"}
              </button>

              {!sucesso && (
                <button
                  type="button"
                  className="email-confirmar"
                  onClick={enviarEmail}
                  disabled={enviando}
                >
                  {enviando ? (
                    <>
                      <LoaderCircle size={17} className="email-girando" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Confirmar envio
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
