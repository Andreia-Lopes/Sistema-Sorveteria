import { useEffect, useState } from 'react';
import './Temporizador.css';

const DURACAO = 90 * 60 * 1000;
const CHAVE = 'sorveteria-temporizador-agua';
const estadoInicial = { restante: DURACAO, terminaEm: null };

function lerTemporizador() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE)) ?? estadoInicial;
  } catch {
    return estadoInicial;
  }
}

function Temporizador() {
  const [estado, setEstado] = useState(lerTemporizador);
  const [agora, setAgora] = useState(Date.now);
  const restante = estado.terminaEm === null
    ? estado.restante
    : Math.max(0, estado.terminaEm - agora);
  const ativo = estado.terminaEm !== null && restante > 0;
  const segundosTotais = Math.ceil(restante / 1000);
  const minutos = Math.floor(segundosTotais / 60);
  const segundos = segundosTotais % 60;

  useEffect(() => {
    if (!ativo) return;

    const intervalo = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(intervalo);
  }, [ativo]);

  function atualizar(proximoEstado) {
    setEstado(proximoEstado);
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify(proximoEstado));
    } catch {
      // O temporizador continua disponível nesta página.
    }
  }

  function alternar() {
    const instante = Date.now();
    setAgora(instante);

    if (ativo) {
      atualizar({ restante: Math.max(0, estado.terminaEm - instante), terminaEm: null });
    } else {
      atualizar({ restante, terminaEm: instante + restante });
    }
  }

  return (
    <section className="temporizador" aria-label="Temporizador da troca da água">
      <span className="temporizador-titulo">Troca da água</span>
      <div className="temporizador-tempo" role="timer">
        {String(minutos).padStart(2, '0')}:
        {String(segundos).padStart(2, '0')}
      </div>
      <div className="temporizador-botoes">
        <button type="button" onClick={alternar} disabled={restante === 0}>
          {ativo ? 'Pausar' : 'Iniciar'}
        </button>
        <button type="button" onClick={() => atualizar(estadoInicial)}>
          Reiniciar
        </button>
      </div>
      <div role="status">
        {restante === 0 && (
          <span className="temporizador-aviso">Hora de trocar a água!</span>
        )}
      </div>
    </section>
  );
}

export default Temporizador;
