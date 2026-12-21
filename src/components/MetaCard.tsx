import { useState } from "react";
import { Check, PartyPopper, AlertTriangle } from "lucide-react";
import { AporteForm } from "./AporteForm";
import { HistoricoAportes } from "./HistoricoAportes";
import type { Meta } from "../types/meta";

type MetaCardProps = {
  meta: Meta;
  onAporte: (novoValorAtual: number) => Promise<string | null>;
  onExcluirAporte: (aporteId: string) => Promise<string | null>;
  onEditar: () => void;
  onExcluir: () => void;
};

const formatarMoeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatarData = (data: string) =>
  new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");

function calcularPrazo(prazo: string) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const fim = new Date(`${prazo}T00:00:00`);

  if (fim < hoje) return { vencida: true, meses: 0 };

  let meses =
    (fim.getFullYear() - hoje.getFullYear()) * 12 +
    (fim.getMonth() - hoje.getMonth());
  if (fim.getDate() > hoje.getDate()) meses += 1;
  return { vencida: false, meses: Math.max(meses, 1) };
}

export function MetaCard({ meta, onAporte, onExcluirAporte, onEditar, onExcluir }: MetaCardProps) {
  const [mostrarAporte, setMostrarAporte] = useState(false);
  const [mostrarHistorico, setMostrarHistorico] = useState(false);

  const percentual = Math.min(
    Math.round((meta.valor_atual / meta.valor_alvo) * 100),
    100
  );
  const concluida = percentual >= 100;

  const infoPrazo = meta.prazo ? calcularPrazo(meta.prazo) : null;
  const vencida = !!infoPrazo?.vencida && !concluida;
  const faltante = Math.max(meta.valor_alvo - meta.valor_atual, 0);
  const valorMensal =
    infoPrazo && !infoPrazo.vencida ? faltante / infoPrazo.meses : 0;

  const corBorda = concluida
    ? "border-l-emerald-500"
    : vencida
    ? "border-l-red-500"
    : "border-l-teal-500";

  async function handleAporte(novoValorAtual: number) {
    const erro = await onAporte(novoValorAtual);
    if (!erro) setMostrarAporte(false);
    return erro;
  }

  return (
    <div
      className={`flex flex-col rounded-xl border-l-4 bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-900 dark:ring-slate-800 ${corBorda}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">{meta.nome}</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {meta.prazo ? `Prazo: ${formatarData(meta.prazo)}` : "Sem prazo definido"}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            concluida
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
              : vencida
              ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
              : "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400"
          }`}
        >
          {concluida && <Check className="h-3 w-3" />}
          {percentual}%
        </span>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all ${
            concluida ? "bg-emerald-500" : vencida ? "bg-red-400" : "bg-teal-500"
          }`}
          style={{ width: `${percentual}%` }}
        />
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Guardado</p>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatarMoeda(meta.valor_atual)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">Meta</p>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{formatarMoeda(meta.valor_alvo)}</p>
        </div>
      </div>

      {concluida && meta.valor_atual > meta.valor_alvo && (
        <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Meta superada em {formatarMoeda(meta.valor_atual - meta.valor_alvo)}
        </p>
      )}

      {concluida && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <PartyPopper className="h-4 w-4" /> Meta concluída!
        </p>
      )}

      {infoPrazo && !concluida && (
        infoPrazo.vencida ? (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-400">
            <AlertTriangle className="h-4 w-4 shrink-0" /> Prazo vencido. Faltam {formatarMoeda(faltante)} para concluir.
          </p>
        ) : (
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {infoPrazo.meses} {infoPrazo.meses === 1 ? "mês restante" : "meses restantes"} ·
            guarde <strong className="text-slate-900 dark:text-slate-100">{formatarMoeda(valorMensal)}</strong>/mês
          </p>
        )
      )}

      {!infoPrazo && !concluida && (
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Faltam <strong className="text-slate-900 dark:text-slate-100">{formatarMoeda(faltante)}</strong> para concluir.
        </p>
      )}

      <div className="mt-auto">
        {mostrarAporte ? (
          <AporteForm
            valorAtual={meta.valor_atual}
            onSalvar={handleAporte}
            onCancelar={() => setMostrarAporte(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setMostrarAporte(true)}
            className="mt-4 w-full rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
          >
            + Registrar aporte
          </button>
        )}

        {mostrarHistorico && (
          <HistoricoAportes
            key={meta.valor_atual}
            metaId={meta.id}
            onExcluirAporte={onExcluirAporte}
          />
        )}

        <div className="mt-3 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setMostrarHistorico((v) => !v)}
            className="font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            {mostrarHistorico ? "Ocultar histórico" : "Ver histórico"}
          </button>
          <div className="flex gap-3">
            <button type="button" onClick={onEditar} className="text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400">
              Editar
            </button>
            <button type="button" onClick={onExcluir} className="text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400">
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
