import { useState } from "react";
import { X } from "lucide-react";
import { formatarMoeda } from "./whatsapp";

export default function ModalPagamento({ fiado, fechar, atualizar }) {
  const [valor, setValor] = useState(
    Number(fiado.saldo).toFixed(2).replace(".", ","),
  );

  const [forma, setForma] = useState("PIX");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const valorNumerico = Number(valor.trim().replace(",", "."));

  const saldoCentavos = Math.round(Number(fiado.saldo) * 100);

  const pagamentoCentavos = Math.round(valorNumerico * 100);

  const saldoRestante = (saldoCentavos - pagamentoCentavos) / 100;

  async function confirmarPagamento(event) {
    event.preventDefault();

    if (salvando) return;

    setErro("");

    if (
      !/^\d{1,10}([.,]\d{1,2})?$/.test(valor.trim()) ||
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0
    ) {
      setErro("Informe um valor válido.");
      return;
    }

    if (pagamentoCentavos > saldoCentavos) {
      setErro("O pagamento não pode ultrapassar o saldo pendente.");
      return;
    }

    setSalvando(true);

    try {
      const resposta = await fetch(
        `${import.meta.env.VITE_API_URL}/api/fiados/${fiado.id_venda}/pagamentos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            valor: valorNumerico.toFixed(2),
            forma,
            saldo_esperado: Number(fiado.saldo).toFixed(2),
          }),
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          resultado.mensagem || "Não foi possível registrar o pagamento.",
        );
      }

      atualizar(resultado.mensagem);
      fechar();
    } catch (erro) {
      setErro(erro.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fiados-fundo">
      <div
        className="fiados-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-pagamento"
      >
        <div className="fiados-modal-topo">
          <h2 id="titulo-pagamento">Registrar pagamento</h2>

          <button
            type="button"
            onClick={fechar}
            disabled={salvando}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <p>
          Cliente: <strong>{fiado.cliente}</strong>
        </p>

        <div className="fiados-resumo-pagamento">
          <div>
            <span>Venda</span>
            <strong>#{fiado.id_venda}</strong>
          </div>

          <div>
            <span>Valor original</span>
            <strong>{formatarMoeda(fiado.total)}</strong>
          </div>

          <div>
            <span>Valor recebido</span>
            <strong>{formatarMoeda(fiado.recebido)}</strong>
          </div>

          <div>
            <span>Saldo pendente</span>
            <strong>{formatarMoeda(fiado.saldo)}</strong>
          </div>
        </div>

        <form onSubmit={confirmarPagamento}>
          <label htmlFor="valor-pagamento">Valor do pagamento</label>

          <input
            id="valor-pagamento"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={valor}
            onChange={(event) => setValor(event.target.value)}
            autoFocus
            required
          />

          <label htmlFor="forma-pagamento-fiado">Forma de pagamento</label>

          <select
            id="forma-pagamento-fiado"
            value={forma}
            onChange={(event) => setForma(event.target.value)}
          >
            <option value="PIX">PIX</option>
            <option value="CARTAO">Cartão</option>
            <option value="DINHEIRO">Dinheiro</option>
          </select>

          {Number.isFinite(saldoRestante) &&
            saldoRestante >= 0 &&
            valorNumerico > 0 && (
              <div className="fiados-saldo-restante">
                <span>Saldo após o pagamento</span>

                <strong>{formatarMoeda(saldoRestante)}</strong>

                <small>
                  {saldoRestante === 0
                    ? "Quitação integral da dívida"
                    : "Pagamento parcial"}
                </small>
              </div>
            )}

          {erro && (
            <p className="fiados-erro" role="alert">
              {erro}
            </p>
          )}

          <div className="fiados-modal-acoes">
            <button
              type="button"
              className="fiados-cancelar"
              onClick={fechar}
              disabled={salvando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="fiados-confirmar"
              disabled={salvando}
            >
              {salvando ? "Registrando..." : "Confirmar pagamento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
