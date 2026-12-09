export type Meta = {
  id: string;
  user_id: string; // ADICIONADO: dono da meta (preenchido pelo Supabase)
  nome: string;
  valor_alvo: number;
  valor_atual: number;
  prazo: string | null;
  created_at: string;
};

// NovaMeta continua sem user_id: o banco preenche sozinho
export type NovaMeta = {
  nome: string;
  valor_alvo: number;
  valor_atual: number;
  prazo: string | null;
};
export type Aporte = {
  id: string;
  meta_id: string;
  user_id: string;
  valor: number;
  created_at: string;
};

