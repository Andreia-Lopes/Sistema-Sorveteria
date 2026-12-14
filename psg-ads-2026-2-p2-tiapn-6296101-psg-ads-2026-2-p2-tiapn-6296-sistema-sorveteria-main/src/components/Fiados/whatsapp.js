export function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatarData(data) {
  if (!data) return "Sem vencimento";

  const [ano, mes, dia] = data.slice(0, 10).split("-");

  return `${dia}/${mes}/${ano}`;
}

export function obterSituacao(vencimento) {
  if (!vencimento) {
    return {
      codigo: "SEM_PRAZO",
      texto: "Sem vencimento",
      classe: "sem-prazo",
      dias: 0,
    };
  }

  const hoje = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Sao_Paulo",
  });

  const dataAtual = new Date(hoje + "T00:00:00Z");

  const dataVencimento = new Date(vencimento.slice(0, 10) + "T00:00:00Z");

  const diferenca = Math.round((dataAtual - dataVencimento) / 86400000);

  if (diferenca > 0) {
    return {
      codigo: "ATRASADO",
      texto:
        diferenca === 1 ? "1 dia de atraso" : `${diferenca} dias de atraso`,
      classe: "atrasado",
      dias: diferenca,
    };
  }

  if (diferenca === 0) {
    return {
      codigo: "HOJE",
      texto: "Vence hoje",
      classe: "hoje",
      dias: 0,
    };
  }

  return {
    codigo: "A_VENCER",
    texto: "A vencer",
    classe: "a-vencer",
    dias: 0,
  };
}

export function gerarLinkWhatsApp(fiado) {
  if (!fiado.telefone) return null;

  let telefone = String(fiado.telefone).replace(/\D/g, "");

  if (telefone.length === 10 || telefone.length === 11) {
    telefone = "55" + telefone;
  }

  if (!/^55[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(telefone)) {
    return null;
  }

  const nome = fiado.cliente.trim().split(" ")[0];
  const valor = formatarMoeda(fiado.saldo);
  const situacao = obterSituacao(fiado.vencimento);
  const data = formatarData(fiado.vencimento);

  let mensagem = `Oi, ${nome}, tudo bem? `;

  switch (situacao.codigo) {
    case "ATRASADO":
      mensagem +=
        `Identificamos um pagamento pendente de ${valor}, ` +
        `com vencimento em ${data}, atualmente com ` +
        `${situacao.texto}. ` +
        `Poderia nos informar uma previsão de pagamento?`;
      break;

    case "HOJE":
      mensagem +=
        `Passando para lembrar que o pagamento ` + `de ${valor} vence hoje.`;
      break;

    case "A_VENCER":
      mensagem +=
        `Passando para lembrar que você possui ` +
        `um valor pendente de ${valor}, ` +
        `com vencimento em ${data}.`;
      break;

    default:
      mensagem +=
        `Identificamos um valor pendente de ${valor} ` + `em nosso sistema.`;
  }

  mensagem +=
    " Caso já tenha realizado o pagamento, " + "desconsidere esta mensagem.";

  return `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
}
