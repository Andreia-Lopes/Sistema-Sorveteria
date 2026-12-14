import { useEffect, useState } from "react";

import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudLightning,
  CloudFog,
  Droplets,
  Lightbulb,
  MapPin,
  RefreshCw,
} from "lucide-react";

import "./PrevisaoTempo.css";

const API = `${import.meta.env.VITE_API_URL}/api/clima`;

// Seleciona o ícone conforme o código meteorológico
function IconeClima({ codigo }) {
  if (codigo === 0) {
    return <Sun size={38} className="clima-sol" />;
  }

  if ([1, 2].includes(codigo)) {
    return <CloudSun size={38} className="clima-sol" />;
  }

  if ([45, 48].includes(codigo)) {
    return <CloudFog size={38} className="clima-nuvem" />;
  }

  if ([95, 96, 99].includes(codigo)) {
    return <CloudLightning size={38} className="clima-tempestade" />;
  }

  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) {
    return <CloudRain size={38} className="clima-chuva" />;
  }

  return <Cloud size={38} className="clima-nuvem" />;
}

// Formata o nome do dia
function identificarDia(data, index) {
  if (index === 0) return "Hoje";
  if (index === 1) return "Amanhã";

  const dia = new Date(data + "T12:00:00");

  const nome = dia.toLocaleDateString("pt-BR", {
    weekday: "long",
  });

  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

// Formata datas sem alterar o fuso
function formatarData(data) {
  const [, mes, dia] = data.split("-");

  return `${dia}/${mes}`;
}

export default function PrevisaoTempo() {
  const [previsao, setPrevisao] = useState(null);

  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState("");

  const [atualizacao, setAtualizacao] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function carregarPrevisao() {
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
            resultado.mensagem || "Erro ao consultar previsão do tempo.",
          );
        }

        if (!controller.signal.aborted) {
          setPrevisao(resultado);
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

    carregarPrevisao();

    return () => controller.abort();
  }, [atualizacao]);

  // Atualização automática a cada 30 minutos
  useEffect(() => {
    const intervalo = setInterval(
      () => {
        setAtualizacao((anterior) => anterior + 1);
      },
      30 * 60 * 1000,
    );

    return () => clearInterval(intervalo);
  }, []);

  return (
    <section className="previsao-tempo">
      <div className="clima-cabecalho">
        <div>
          <h2>Previsão do tempo</h2>

          <p>
            Planeje a reposição de insumos conforme as condições meteorológicas.
          </p>
        </div>

        <div className="clima-localizacao">
          <MapPin size={16} />

          <span>{previsao?.cidade || "Belo Horizonte"}</span>
        </div>
      </div>

      {carregando && (
        <div className="clima-carregamento">
          <RefreshCw size={22} />

          <span>Consultando previsão do tempo...</span>
        </div>
      )}

      {erro && (
        <div className="clima-erro" role="alert">
          <p>{erro}</p>

          <button
            type="button"
            onClick={() => setAtualizacao((anterior) => anterior + 1)}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {previsao && !carregando && !erro && (
        <>
          <div className="clima-dias">
            {previsao.dias.map((dia, index) => (
              <article key={dia.data} className="clima-dia">
                <div className="clima-dia-topo">
                  <div>
                    <h3>{identificarDia(dia.data, index)}</h3>

                    <span className="clima-data">{formatarData(dia.data)}</span>
                  </div>

                  <IconeClima codigo={dia.codigo} />
                </div>

                <div className="clima-temperaturas">
                  <strong>{dia.maxima}°C</strong>

                  <span>/ {dia.minima}°C</span>
                </div>

                <p className="clima-condicao">{dia.condicao}</p>

                <div className="clima-precipitacao">
                  <Droplets size={17} />

                  <span>{dia.chuva}% de chance de chuva</span>
                </div>
              </article>
            ))}
          </div>

          <div className="clima-recomendacoes">
            <div className="clima-recomendacoes-titulo">
              <Lightbulb size={20} />

              <h3>Sugestões de planejamento</h3>
            </div>

            <ul>
              {previsao.recomendacoes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="clima-rodape">
            <span>
              Atualizado às{" "}
              {new Date(previsao.atualizado_em).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "America/Sao_Paulo",
              })}
            </span>

            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Dados meteorológicos por Open-Meteo
            </a>
          </div>
        </>
      )}
    </section>
  );
}
