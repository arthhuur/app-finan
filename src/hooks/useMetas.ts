import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Meta, NovaMeta } from "../types/meta";

export function useMetas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const buscarMetas = useCallback(async () => {
    const { data, error } = await supabase
      .from("metas")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      setErro(error.message);
    } else {
      setErro(null);
      setMetas(
        (data ?? []).map((m) => ({
          ...m,
          valor_alvo: Number(m.valor_alvo),
          valor_atual: Number(m.valor_atual),
        }))
      );
    }
    setCarregando(false);
  }, []);

  useEffect(() => {
    buscarMetas();
  }, [buscarMetas]);

  async function criarMeta(dados: NovaMeta): Promise<string | null> {
    const { error } = await supabase.from("metas").insert(dados);
    if (error) return error.message;
    await buscarMetas();
    return null;
  }

  async function registrarAporte(id: string, novoValorAtual: number): Promise<string | null> {
    const meta = metas.find((m) => m.id === id);
    if (!meta) return "Meta não encontrada.";

    const valorAporte = Number((novoValorAtual - meta.valor_atual).toFixed(2));

    const { error } = await supabase
      .from("metas")
      .update({ valor_atual: novoValorAtual })
      .eq("id", id);
    if (error) return error.message;

    const { error: erroHistorico } = await supabase
      .from("aportes")
      .insert({ meta_id: id, valor: valorAporte });

    await buscarMetas();
    if (erroHistorico) return `Aporte salvo, mas não entrou no histórico: ${erroHistorico.message}`;
    return null;
  }

  async function excluirAporte(aporteId: string): Promise<string | null> {
    const { error } = await supabase.rpc("excluir_aporte", { p_aporte_id: aporteId });
    if (error) return error.message;
    await buscarMetas();
    return null;
  }

  async function editarMeta(id: string, dados: NovaMeta): Promise<string | null> {
    const { error } = await supabase.from("metas").update(dados).eq("id", id);
    if (error) return error.message;
    await buscarMetas();
    return null;
  }

  async function excluirMeta(id: string): Promise<string | null> {
    const { data, error } = await supabase
      .from("metas")
      .delete()
      .eq("id", id)
      .select();

    if (error) return error.message;
    if (!data || data.length === 0) return "Meta não encontrada ou sem permissão.";

    await buscarMetas();
    return null;
  }

  return {
    metas,
    carregando,
    erro,
    criarMeta,
    editarMeta,
    excluirMeta,
    registrarAporte,
    excluirAporte,
  };
}
