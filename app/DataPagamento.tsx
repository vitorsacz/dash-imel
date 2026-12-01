"use client";

import { dataBR, hoje } from "@/lib/format";

/** Escolhe a data usada ao registrar pagamentos ("Recebi", comprovantes, mantenedores). */
export default function DataPagamento({ valor, mudar }: { valor: string; mudar: (v: string) => void }) {
  const ehHoje = valor === hoje();
  return (
    <div className={"vidro data-pag" + (ehHoje ? "" : " outra")}>
      <label>
        <span>Data do pagamento</span>
        <input type="date" value={valor} max={hoje()} onChange={(e) => mudar(e.target.value || hoje())} />
      </label>
      <p>
        {ehHoje
          ? "Os pagamentos que você marcar agora entram com a data de hoje. Para lançar algo que foi pago antes, troque a data aqui."
          : <>Atenção: os pagamentos que você marcar agora entram com a data <b>{dataBR(valor)}</b>.</>}
      </p>
      {!ehHoje && <button type="button" className="ghost sm" onClick={() => mudar(hoje())}>Voltar para hoje</button>}
    </div>
  );
}
