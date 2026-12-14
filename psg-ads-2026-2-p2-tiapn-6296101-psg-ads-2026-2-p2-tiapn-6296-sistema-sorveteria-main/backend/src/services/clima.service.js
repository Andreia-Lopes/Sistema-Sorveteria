
// Coordenadas de Belo Horizonte
const LATITUDE = -19.9167;
const LONGITUDE = -43.9345;

// Armazena temporariamente a previsão
let previsaoSalva = null;
let ultimaConsulta = 0;
let limiteAtingidoAte = 0;

const TEMPO_CACHE = 30 * 60 * 1000;

// Interpreta os códigos meteorológicos
function identificarClima(codigo) {
  if (codigo === 0) {
    return "Ensolarado";
  }

  if ([1, 2].includes(codigo)) {
    return "Parcialmente nublado";
  }

  if (codigo === 3) {
    return "Nublado";
  }

  if ([45, 48].includes(codigo)) {
    return "Nevoeiro";
  }

  if ([51, 53, 55, 56, 57].includes(codigo)) {
    return "Garoa";
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) {
    return "Chuva";
  }

  if ([95, 96, 99].includes(codigo)) {
    return "Tempestade";
  }

  return "Tempo variável";
}

// Gera recomendações para o gerente
function gerarRecomendacoes(dias) {
  const recomendacoes = [];

  const calor = dias.some((dia) => dia.maxima >= 30);

  const chuva = dias.some((dia) => dia.chuva >= 70);

  const frio = dias.some((dia) => dia.maxima < 20);

  if (calor) {
    recomendacoes.push(
      "Previsão de temperaturas elevadas. Verifique a disponibilidade de sorvetes, leite, coberturas e demais insumos.",
    );
  }

  if (chuva) {
    recomendacoes.push(
      "Alta probabilidade de chuva. Considere uma possível redução na demanda presencial.",
    );
  }

  if (frio) {
    recomendacoes.push(
      "Previsão de temperaturas baixas. Avalie a necessidade de reposição de insumos perecíveis para evitar desperdícios.",
    );
  }

  if (recomendacoes.length === 0) {
    recomendacoes.push(
      "Condições meteorológicas dentro dos parâmetros habituais de planejamento. Mantenha o acompanhamento do estoque.",
    );
  }

  return recomendacoes;
}

// Consulta a API Open-Meteo
async function consultarPrevisao() {
  const agora = Date.now();

  const hoje = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Sao_Paulo",
  });

  // Reutiliza a previsão durante 30 minutos
  if (
    previsaoSalva &&
    agora - ultimaConsulta < TEMPO_CACHE &&
    previsaoSalva.dias[0].data === hoje
  ) {
    return previsaoSalva;
  }

  // Evita novas consultas quando o limite diário foi atingido
  if (agora < limiteAtingidoAte) {
    if (previsaoSalva) {
      return previsaoSalva;
    }

    throw new Error(
      "Limite diário da API meteorológica atingido. Tente novamente amanhã.",
    );
  }

  const parametros = new URLSearchParams({
    latitude: String(LATITUDE),
    longitude: String(LONGITUDE),

    daily: [
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "weather_code",
    ].join(","),

    timezone: "America/Sao_Paulo",
    forecast_days: "3",
  });

  const url = `https://api.open-meteo.com/v1/forecast?${parametros}`;

  const resposta = await fetch(url, {
    signal: AbortSignal.timeout(10000),
  });

  if (!resposta.ok) {
    if (resposta.status === 429) {
      limiteAtingidoAte = Date.now() + 24 * 60 * 60 * 1000;

      if (previsaoSalva) {
        return previsaoSalva;
      }

      throw new Error(
        "Limite diário da API meteorológica atingido. Tente novamente amanhã.",
      );
    }

    const detalhe = await resposta.text();

    throw new Error(
      `Open-Meteo respondeu HTTP ${resposta.status}: ${detalhe}`,
    );
  }

  const dados = await resposta.json();

  if (!Array.isArray(dados.daily?.time) || dados.daily.time.length !== 3) {
    throw new Error("Dados meteorológicos incompletos.");
  }

  const dias = dados.daily.time.map((data, index) => {
    const maxima = dados.daily.temperature_2m_max[index];

    const minima = dados.daily.temperature_2m_min[index];

    const chuva = dados.daily.precipitation_probability_max[index];

    const codigo = dados.daily.weather_code[index];

    if (
      !Number.isFinite(maxima) ||
      !Number.isFinite(minima) ||
      !Number.isFinite(chuva) ||
      !Number.isFinite(codigo)
    ) {
      throw new Error("Previsão meteorológica incompleta.");
    }

    return {
      data,
      maxima: Math.round(maxima),
      minima: Math.round(minima),
      chuva,
      codigo,
      condicao: identificarClima(codigo),
    };
  });

  const resultado = {
    cidade: "Belo Horizonte",
    dias,
    recomendacoes: gerarRecomendacoes(dias),
    atualizado_em: new Date().toISOString(),
  };

  previsaoSalva = resultado;
  ultimaConsulta = Date.now();

  return resultado;
}

module.exports = {
  consultarPrevisao,
};
