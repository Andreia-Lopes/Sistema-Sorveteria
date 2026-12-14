const financeiroService = require("./financeiro.service");
const { createHash } = require("node:crypto");

// Formatação monetária
function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// Gera um relatório financeiro em HTML
function gerarRelatorioHTML(dados, referencia) {
  const [ano, mes] = referencia.split("-");

  const nomeMes = new Date(Number(ano), Number(mes) - 1, 1).toLocaleDateString(
    "pt-BR",
    {
      month: "long",
      year: "numeric",
    },
  );

  const referenciaFormatada =
    nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1);

  const corResultado =
    dados.lucro_liquido > 0
      ? "#21683f"
      : dados.lucro_liquido < 0
        ? "#a33333"
        : "#805d16";

  const fundoResultado =
    dados.lucro_liquido > 0
      ? "#e6f3e9"
      : dados.lucro_liquido < 0
        ? "#fce8e8"
        : "#fff4d8";

  const situacao =
    dados.lucro_liquido > 0
      ? "Lucro"
      : dados.lucro_liquido < 0
        ? "Prejuízo"
        : "Equilíbrio";

  // Título de cada seção
  function titulo(texto) {
    return `
      <tr>
        <td
          colspan="2"
          style="
            padding:24px 0 12px;
            font-family:Arial,sans-serif;
            font-size:18px;
            font-weight:bold;
            color:#193e33;
            border-bottom:2px solid #dce9df;
          "
        >
          ${texto}
        </td>
      </tr>
    `;
  }

  // Linha com descrição e valor
  function linha(descricao, valor, destaque = false) {
    const fundo = destaque ? "#edf5ef" : "#ffffff";
    const peso = destaque ? "bold" : "normal";

    return `
      <tr>
        <td
          class="descricao"
          width="55%"
          valign="middle"
          bgcolor="${fundo}"
          style="
            padding:14px 8px;
            font-family:Arial,sans-serif;
            font-size:15px;
            line-height:21px;
            color:#344b40;
            font-weight:${peso};
            border-bottom:1px solid #e8ede9;
          "
        >
          ${descricao}
        </td>

        <td
          class="valor"
          width="45%"
          align="right"
          valign="middle"
          bgcolor="${fundo}"
          style="
            padding:14px 8px;
            font-family:Arial,sans-serif;
            font-size:15px;
            line-height:21px;
            color:#193e33;
            font-weight:bold;
            text-align:right;
            overflow-wrap:anywhere;
            border-bottom:1px solid #e8ede9;
          "
        >
          ${valor}
        </td>
      </tr>
    `;
  }

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">

    <head>
      <meta charset="UTF-8">

      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
      >

      <meta name="color-scheme" content="light">

      <style>
        body {
          margin: 0;
          padding: 0;
          width: 100%;
          background-color: #f4f5f2;
          -webkit-text-size-adjust: 100%;
        }

        table {
          border-spacing: 0;
          border-collapse: collapse;
        }

        @media only screen and (max-width: 480px) {

          .area-externa {
            padding: 0 !important;
          }

          .conteudo {
            padding: 16px !important;
          }

          .cabecalho {
            padding: 25px 18px !important;
          }

          .titulo-principal {
            font-size: 23px !important;
          }

          .resultado {
            font-size: 28px !important;
          }

          .descricao {
            padding: 12px 5px !important;
            font-size: 14px !important;
          }

          .valor {
            padding: 12px 5px !important;
            font-size: 14px !important;
          }
        }

        @media only screen and (max-width: 360px) {

          .descricao,
          .valor {
            display: block !important;
            width: auto !important;
            text-align: left !important;
          }

          .descricao {
            border-bottom: none !important;
            padding-bottom: 3px !important;
          }

          .valor {
            padding-top: 3px !important;
            font-size: 16px !important;
          }
        }
      </style>

    </head>

    <body style="
      margin:0;
      padding:0;
      background-color:#f4f5f2;
      font-family:Arial,sans-serif;
    ">

      <table
        role="presentation"
        width="100%"
        cellpadding="0"
        cellspacing="0"
        border="0"
        bgcolor="#f4f5f2"
      >
        <tr>
          <td
            align="center"
            class="area-externa"
            style="padding:20px 10px;"
          >

            <table
              role="presentation"
              width="100%"
              cellpadding="0"
              cellspacing="0"
              border="0"
              bgcolor="#ffffff"
              style="
                width:100%;
                max-width:600px;
                background-color:#ffffff;
              "
            >

              <!-- CABEÇALHO -->

              <tr>
                <td
                  class="cabecalho"
                  bgcolor="#193e33"
                  align="center"
                  style="
                    padding:34px 24px;
                    color:#ffffff;
                    text-align:center;
                  "
                >

                  <div style="
                    font-family:Georgia,serif;
                    font-size:29px;
                    font-weight:bold;
                    color:#ffffff;
                  ">
                    Sorvetes L&amp;A
                  </div>

                  <div
                    class="titulo-principal"
                    style="
                      margin-top:18px;
                      font-family:Arial,sans-serif;
                      font-size:24px;
                      line-height:30px;
                      font-weight:bold;
                      color:#ffffff;
                    "
                  >
                    Relatório financeiro
                  </div>

                  <div style="
                    margin-top:8px;
                    font-size:16px;
                    color:#d6e8dc;
                  ">
                    ${referenciaFormatada}
                  </div>

                </td>
              </tr>

              <!-- CONTEÚDO -->

              <tr>
                <td
                  class="conteudo"
                  style="padding:26px;"
                >

                  <!-- RESULTADO DO MÊS -->

                  <table
                    role="presentation"
                    width="100%"
                    cellpadding="0"
                    cellspacing="0"
                    border="0"
                  >
                    <tr>
                      <td
                        bgcolor="${fundoResultado}"
                        align="center"
                        style="
                          padding:24px 12px;
                          border-radius:12px;
                          text-align:center;
                        "
                      >

                        <div style="
                          color:${corResultado};
                          font-size:15px;
                          font-weight:bold;
                        ">
                          Resultado líquido do período
                        </div>

                        <div
                          class="resultado"
                          style="
                            margin:12px 0;
                            color:${corResultado};
                            font-size:32px;
                            font-weight:bold;
                            overflow-wrap:anywhere;
                          "
                        >
                          ${formatarMoeda(dados.lucro_liquido)}
                        </div>

                        <div style="
                          color:${corResultado};
                          font-size:16px;
                          font-weight:bold;
                        ">
                          ${situacao}
                        </div>

                      </td>
                    </tr>
                  </table>

                  <!-- INDICADORES -->

                  <table
                    width="100%"
                    cellpadding="0"
                    cellspacing="0"
                    border="0"
                    style="
                      width:100%;
                      table-layout:fixed;
                    "
                  >

                    ${titulo("Desempenho das vendas")}

                    ${linha(
                      "Faturamento bruto",
                      formatarMoeda(dados.faturamento),
                      true,
                    )}

                    ${linha("Vendas realizadas", dados.quantidade_vendas)}

                    ${linha("Ticket médio", formatarMoeda(dados.ticket_medio))}

                    ${titulo("Recebimentos")}

                    ${linha("PIX", formatarMoeda(dados.pagamentos.pix))}

                    ${linha("Cartão", formatarMoeda(dados.pagamentos.cartao))}

                    ${linha(
                      "Dinheiro",
                      formatarMoeda(dados.pagamentos.dinheiro),
                    )}

                    ${linha(
                      "Total recebido",
                      formatarMoeda(dados.total_recebido),
                      true,
                    )}

                    ${titulo("Custos e perdas")}

                    ${linha(
                      "Custo dos produtos vendidos",
                      formatarMoeda(dados.custo_vendas),
                    )}

                    ${linha("Perdas de estoque", formatarMoeda(dados.perdas))}

                    ${linha(
                      "Total de custos",
                      formatarMoeda(dados.total_custos),
                      true,
                    )}

                    ${titulo("Despesas")}

                    ${linha(
                      "Compras de estoque",
                      formatarMoeda(dados.compras_estoque),
                    )}

                    ${linha(
                      "Despesas operacionais",
                      formatarMoeda(dados.despesas_operacionais),
                    )}

                    ${linha(
                      "Total de despesas",
                      formatarMoeda(dados.total_despesas),
                      true,
                    )}

                    ${titulo("Fluxo financeiro")}

                    ${linha("Entradas", formatarMoeda(dados.total_recebido))}

                    ${linha("Saídas", formatarMoeda(dados.total_despesas))}

                    ${linha(
                      "Saldo do período",
                      formatarMoeda(dados.saldo),
                      true,
                    )}

                  </table>

                  <!-- OBSERVAÇÕES -->

                  <table
                    role="presentation"
                    width="100%"
                    cellpadding="0"
                    cellspacing="0"
                    border="0"
                  >
                    <tr>
                      <td style="padding-top:25px;">

                        <div style="
                          background-color:#f6f7f4;
                          padding:16px;
                          border-left:4px solid #48765c;
                          border-radius:6px;
                          font-size:14px;
                          line-height:22px;
                          color:#516458;
                        ">

                          <strong style="color:#193e33;">
                            Sobre este relatório
                          </strong>

                          <p style="margin:10px 0;">
                            O faturamento considera todas
                            as vendas realizadas no período,
                            incluindo vendas fiadas.
                          </p>

                          <p style="margin:10px 0;">
                            Os recebimentos incluem os valores
                            efetivamente pagos pelos clientes.
                          </p>

                          <p style="margin:10px 0 0;">
                            O resultado líquido considera o
                            faturamento, os custos dos produtos
                            vendidos, as perdas e as despesas
                            operacionais registradas.
                          </p>

                        </div>

                      </td>
                    </tr>
                  </table>

                </td>
              </tr>

              <!-- RODAPÉ -->

              <tr>
                <td
                  bgcolor="#193e33"
                  align="center"
                  style="
                    padding:24px 16px;
                    text-align:center;
                    color:#ffffff;
                  "
                >

                  <div style="
                    font-family:Georgia,serif;
                    font-size:19px;
                    font-weight:bold;
                  ">
                    Sorvetes L&amp;A
                  </div>

                  <div style="
                    margin-top:10px;
                    color:#d6e8dc;
                    font-size:13px;
                    line-height:20px;
                  ">
                    Sistema de Gestão da Sorveteria
                    <br>
                    Relatório gerado automaticamente
                  </div>

                  <div style="
                    margin-top:14px;
                    color:#bcd4c4;
                    font-size:12px;
                  ">
                    Documento de uso administrativo.
                  </div>

                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

    </body>
    </html>
  `;
}

// Consulta os dados e envia o relatório
async function enviarRelatorio(mesReferencia) {
  const chave = process.env.RESEND_API_KEY;
  const remetente = process.env.RESEND_FROM;
  const destinatario = process.env.RESEND_EMAIL_TESTE;

  if (!chave || !remetente || !destinatario) {
    throw new Error("Configuração do serviço de e-mail incompleta.");
  }

  const [ano, mes] = mesReferencia.split("-").map(Number);

  const inicio = `${mesReferencia}-01`;

  const proximoMes = mes === 12 ? 1 : mes + 1;

  const proximoAno = mes === 12 ? ano + 1 : ano;

  const fim = `${proximoAno}-${String(proximoMes).padStart(2, "0")}-01`;

  // Reutiliza os cálculos financeiros existentes
  const dados = await financeiroService.apurarResultado(inicio, fim);

  const html = gerarRelatorioHTML(dados, mesReferencia);

  const assunto = `Relatório financeiro - ${String(mes).padStart(2, "0")}/${ano} - Sorvetes L&A`;

  const texto = [
    assunto,
    "",
    `Faturamento: ${formatarMoeda(dados.faturamento)}`,
    `Vendas: ${dados.quantidade_vendas}`,
    `Recebimentos: ${formatarMoeda(dados.total_recebido)}`,
    `Despesas: ${formatarMoeda(dados.total_despesas)}`,
    `Saldo: ${formatarMoeda(dados.saldo)}`,
    `Resultado líquido: ${formatarMoeda(dados.lucro_liquido)}`,
  ].join("\n");

  const email = {
    from: `Sorvetes L&A <${remetente}>`,
    to: [destinatario],
    subject: assunto,
    html,
    text: texto,
  };

  // Identifica relatórios idênticos para evitar duplicidade
  const identificador = createHash("sha256")
    .update(JSON.stringify(email))
    .digest("hex");

  const resposta = await fetch("https://api.resend.com/emails", {
    method: "POST",

    headers: {
      Authorization: `Bearer ${chave}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `relatorio-${identificador}`,
    },

    body: JSON.stringify(email),

    signal: AbortSignal.timeout(15000),
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    console.error("Falha no Resend:", resposta.status, resultado.name);

    const erro = new Error("O serviço de e-mail recusou o envio.");

    erro.status = 502;

    throw erro;
  }

  return {
    mensagem: "Relatório aceito pelo serviço de e-mail.",
    id_email: resultado.id,
  };
}

module.exports = {
  enviarRelatorio,
};
