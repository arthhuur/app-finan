import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Aporte } from "../types/meta";

const formatarMoeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatarDataHora = (data: string) =>
  new Date(data).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

type HistoricoAportesProps = {
  metaId: string;
  onExcluirAporte: (aporteId: string) => Promise<string | null>;
};

export function HistoricoAportes({ metaId, onExcluirAporte }: HistoricoAportesProps) {
  const [aportes, setAportes] = useState<Aporte[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    supabase
      .from("aportes")
      .select("*")
      .eq("meta_id", metaId)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!ativo) return;
        if (error) setErro(error.message);
        else setAportes((data ?? []).map((a) => ({ ...a, valor: Number(a.valor) })));
        setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [metaId]);

  async function handleExcluir(id: string) {
    setExcluindoId(id);
    const erroExclusao = await onExcluirAporte(id);
    setExcluindoId(null);
    setConfirmandoId(null);
    if (erroExclusao) {
      setErro(erroExclusao);
      return;
    }
    setAportes((lista) => lista.filter((a) => a.id !== id));
  }

  if (carregando)
    return <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Carregando histórico...</p>;
  if (erro) return <p className="mt-3 text-xs text-red-600 dark:text-red-400">Erro: {erro}</p>;
  if (aportes.length === 0)
    return <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Nenhum aporte registrado ainda.</p>;

  return (
    <ul className="mt-3 max-h-40 divide-y divide-slate-100 overflow-y-auto rounded-lg bg-slate-50 px-3 dark:divide-slate-700 dark:bg-slate-800">
      {aportes.map((a) => (
        <li key={a.id} className="flex items-center justify-between gap-2 py-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">{formatarDataHora(a.created_at)}</span>

          {confirmandoId === a.id ? (
            <span className="flex items-center gap-2">
              <span className="text-slate-600 dark:text-slate-300">Excluir?</span>
              <button
                type="button"
                disabled={excluindoId === a.id}
                onClick={() => handleExcluir(a.id)}
                className="font-semibold text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
              >
                {excluindoId === a.id ? "..." : "Sim"}
              </button>
              <button
                type="button"
                disabled={excluindoId === a.id}
                onClick={() => setConfirmandoId(null)}
                className="text-slate-500 hover:underline dark:text-slate-400"
              >
                Não
              </button>
            </span>
          ) : (
            <span className="flex items-center gap-3">
              <span
                className={`font-semibold ${
                  a.valor >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {a.valor >= 0 ? "+" : ""}
                {formatarMoeda(a.valor)}
              </span>
              <button
                type="button"
                onClick={() => setConfirmandoId(a.id)}
                title="Excluir aporte"
                className="text-slate-400 hover:text-red-600 dark:text-slate-500 dark:hover:text-red-400"
              >
                ✕
              </button>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
