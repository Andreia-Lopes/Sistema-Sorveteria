import { useState } from "react";
import { X } from "lucide-react";

export default function ModalTelefone({ cliente, fechar, atualizar }) {
  const [telefone, setTelefone] = useState(cliente.telefone || "");

  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvarTelefone(event) {
    event.preventDefault();

    if (salvando) return;

    setSalvando(true);
    setErro("");

    try {
      const resposta = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clientes/${cliente.id_cliente}/telefone`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            telefone,
          }),
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao atualizar telefone.");
      }

      atualizar("Telefone atualizado com sucesso.");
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
        aria-labelledby="titulo-telefone"
      >
        <div className="fiados-modal-topo">
          <h2 id="titulo-telefone">Editar telefone</h2>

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
          Cliente: <strong>{cliente.cliente}</strong>
        </p>

        <form onSubmit={salvarTelefone}>
          <label htmlFor="telefone-cliente">Telefone com DDD</label>

          <input
            id="telefone-cliente"
            type="tel"
            placeholder="(31) 99999-9999"
            value={telefone}
            onChange={(event) => setTelefone(event.target.value)}
            maxLength={25}
            autoFocus
            required
          />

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
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
