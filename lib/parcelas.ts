// Parcelas preenchidas em cascata: o lucro acumulado enche a 1ª parcela,
// o que sobra passa para a 2ª, e assim por diante. O mês em que cada
// dinheiro entrou não importa — só o total.
import type { Config } from "./types";

export type Parcela = {
  n: number;
  mes: string; // AAAA-MM
  valor: number;
  coberto: number;
  status: "quitada" | "parcial" | "aberta";
  vencida: boolean; // mês já passou e não está quitada
  atual: boolean; // é a parcela do mês corrente
};

export function somarMeses(mes: string, n: number) {
  const [y, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export function calcularParcelas(lucro: number, cfg: Config, mesAtual: string) {
  const total = Math.max(0, cfg.metaTotal);
  const mensal = Math.max(1, cfg.metaMes);
  const qtd = Math.max(1, Math.ceil(total / mensal - 1e-9));
  let saldo = Math.max(0, lucro);
  const lista: Parcela[] = [];
  for (let i = 0; i < qtd; i++) {
    const valor = Math.round(Math.min(mensal, total - i * mensal) * 100) / 100;
    const coberto = Math.round(Math.min(valor, saldo) * 100) / 100;
    saldo = Math.max(0, saldo - valor);
    const mes = somarMeses(cfg.inicio || mesAtual, i);
    const status = coberto >= valor - 0.004 ? "quitada" : coberto > 0 ? "parcial" : "aberta";
    lista.push({ n: i + 1, mes, valor, coberto, status, vencida: mes < mesAtual && status !== "quitada", atual: mes === mesAtual });
  }
  const quitadas = lista.filter((p) => p.status === "quitada").length;
  const proxima = lista.find((p) => p.status !== "quitada") ?? null;
  const doMes = lista.find((p) => p.atual) ?? null;
  // Até o mês atual, quanto deveria estar pago e quanto falta para ficar em dia
  const devidoAteAgora = lista.filter((p) => p.mes <= mesAtual).reduce((a, p) => a + p.valor, 0);
  const faltaEmDia = Math.max(0, devidoAteAgora - Math.max(0, lucro));
  const adiantado = Math.max(0, Math.max(0, lucro) - devidoAteAgora);
  return { lista, quitadas, total: qtd, proxima, doMes, faltaEmDia, adiantado };
}
