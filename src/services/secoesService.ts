import { supabase } from "../lib/supabase";

export type TipoSecao = "contas" | "investimentos";

export interface Secao {
  id: string;
  nome: string;
  tipo: TipoSecao;
  created_at: string;
}

const TABELA = "secoes";

export async function listarSecoes(): Promise<Secao[]> {
  const { data, error } = await supabase
    .from(TABELA)
    .select("id, nome, tipo, created_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as Secao[];
}

export async function criarSecao(nome: string, tipo: TipoSecao): Promise<Secao> {
  const { data, error } = await supabase
    .from(TABELA)
    .insert({ nome: nome.trim(), tipo })
    .select("id, nome, tipo, created_at")
    .single();
  if (error) throw error;
  return data as Secao;
}

export async function renomearSecao(id: string, nome: string): Promise<void> {
  const { error } = await supabase.from(TABELA).update({ nome: nome.trim() }).eq("id", id);
  if (error) throw error;
}

export async function excluirSecao(id: string): Promise<void> {
  const { error } = await supabase.from(TABELA).delete().eq("id", id);
  if (error) throw error;
}
