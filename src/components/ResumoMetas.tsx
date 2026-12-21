import { Wallet, Target, CheckCircle2, AlarmClock, type LucideIcon } from "lucide-react";
import type { Meta } from "../types/meta";

const formatarMoeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

type Item = {
  titulo: string;
  valor: string;
  cor: string;
  Icone: LucideIcon;
};

export function ResumoMetas({ metas }: { metas: Meta[] }) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const totalGuardado = metas.reduce((s, m) => s + m.valor_atual, 0);
  const totalAlvo = metas.reduce((s, m) => s + m.valor_alvo, 0);
  const concluidas = metas.filter((m) => m.valor_atual >= m.valor_alvo).length;
  const vencidas = metas.filter(
    (m) => m.prazo && m.valor_atual < m.valor_alvo && new Date(`${m.prazo}T00:00:00`) < hoje
  ).length;
  const progresso = totalAlvo > 0 ? Math.min(Math.round((totalGuardado / totalAlvo) * 100), 100) : 0;

  const itens: Item[] = [
    { titulo: "Total guardado", valor: formatarMoeda(totalGuardado), cor: "text-teal-700 dark:text-teal-400", Icone: Wallet },
    { titulo: "Total das metas", valor: formatarMoeda(totalAlvo), cor: "text-slate-900 dark:text-slate-100", Icone: Target },
    { titulo: "Concluídas", valor: `${concluidas} de ${metas.length}`, cor: "text-emerald-700 dark:text-emerald-400", Icone: CheckCircle2 },
    {
      titulo: "Vencidas",
      valor: String(vencidas),
      cor: vencidas > 0 ? "text-red-600 dark:text-red-400" : "text-slate-900 dark:text-slate-100",
      Icone: AlarmClock,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {itens.map(({ titulo, valor, cor, Icone }) => (
          <div key={titulo} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{titulo}</p>
              <Icone className={`h-5 w-5 ${cor}`} />
            </div>
            <p className={`mt-2 text-2xl font-bold ${cor}`}>{valor}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-gradient-to-r from-teal-600 to-emerald-500 p-5 text-white shadow-sm dark:from-teal-700 dark:to-emerald-600">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Progresso geral</span>
          <span className="font-bold">{progresso}%</span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/30">
          <div className="h-full rounded-full bg-white transition-all" style={{ width: `${progresso}%` }} />
        </div>
      </div>
    </div>
  );
}
