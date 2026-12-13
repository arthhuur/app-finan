import { supabase } from "../lib/supabase";

export type TipoConta = "avulsa" | "fixa" | "parcelada";

export interface Conta {
  id: string;
  user_id: string;
  secao_id: string | null;
  grupo_id: string;
  descricao: string;
  valor: number;
  vencimento: string; // "YYYY-MM-DD"
  tipo: TipoConta;
  parcela_numero: number | null;
  parcela_total: number | null;
  pago: boolean;
  lembrete_enviado: boolean;
  created_at: string;
}

export interface NovaConta {
  descricao: string;
  valor: number;
  vencimento: string;
  tipo: TipoConta;
  quantidade?: number;
}

const TABELA = "contas_pagar";

function formatarData(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function somarMeses(data: string, meses: number): string {
  const [a, m, d] = data.split("-").map(Number);
  const ultimoDia = new Date(a, m - 1 + meses + 1, 0).getDate();
  return formatarData(new Date(a, m - 1 + meses, Math.min(d, ultimoDia)));
}

function hojeISO(diasAMais = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + diasAMais);
  return formatarData(d);
}

export async function listarContasDoMes(secaoId: string, ano: number, mes: number): Promise<Conta[]> {
  const inicio = `${ano}-${String(mes).padStart(2, "0")}-01`;
  const fim = somarMeses(inicio, 1);
  const { data, error } = await supabase
    .from(TABELA)
    .select("*")
    .eq("secao_id", secaoId)
    .gte("vencimento", inicio)
    .lt("vencimento", fim)
    .order("vencimento", { ascending: true });
  if (error) throw error;
  return data as Conta[];
}

export async function listarAlertas(secaoId: string): Promise<Conta[]> {
  const { data, error } = await supabase
    .from(TABELA)
    .select("*")
    .eq("secao_id", secaoId)
    .eq("pago", false)
    .lte("vencimento", hojeISO(3))
    .order("vencimento", { ascending: true });
  if (error) throw error;
  return data as Conta[];
}

export async function criarContas(secaoId: string, nova: NovaConta): Promise<void> {
  const grupoId = crypto.randomUUID();
  const qtd = nova.tipo === "avulsa" ? 1 : Math.max(1, nova.quantidade ?? 1);
  const linhas = Array.from({ length: qtd }, (_, i) => ({
    secao_id: secaoId,
    grupo_id: grupoId,
    descricao: nova.descricao.trim(),
    valor: nova.valor,
    vencimento: somarMeses(nova.vencimento, i),
    tipo: nova.tipo,
    parcela_numero: nova.tipo === "parcelada" ? i + 1 : null,
    parcela_total: nova.tipo === "parcelada" ? qtd : null,
  }));
  const { error } = await supabase.from(TABELA).insert(linhas);
  if (error) throw error;
}

export async function marcarPago(id: string, pago: boolean): Promise<void> {
  const { error } = await supabase.from(TABELA).update({ pago }).eq("id", id);
  if (error) throw error;
}

export async function excluirConta(conta: Conta, todasDoGrupo = false): Promise<void> {
  const { error } = todasDoGrupo
    ? await supabase.from(TABELA).delete().eq("grupo_id", conta.grupo_id)
    : await supabase.from(TABELA).delete().eq("id", conta.id);
  if (error) throw error;
}
