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

export function HistoricoAportes({ metaId }: { metaId: string }) {
  const [aportes, setAportes] = useState<Aporte[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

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

  if (carregando) return <p className="mt-3 text-xs text-slate-500">Carregando histórico...</p>;
  if (erro) return <p className="mt-3 text-xs text-red-600">Erro: {erro}</p>;
  if (aportes.length === 0)
    return <p className="mt-3 text-xs text-slate-500">Nenhum aporte registrado ainda.</p>;

  return (
    <ul className="mt-3 max-h-40 divide-y divide-slate-100 overflow-y-auto rounded-lg bg-slate-50 px-3">
      {aportes.map((a) => (
        <li key={a.id} className="flex justify-between py-2 text-xs">
          <span className="text-slate-500">{formatarDataHora(a.created_at)}</span>
          <span className={`font-semibold ${a.valor >= 0 ? "text-emerald-700" : "text-red-600"}`}>
            {a.valor >= 0 ? "+" : ""}
            {formatarMoeda(a.valor)}
          </span>
        </li>
      ))}
    </ul>
  );
}
