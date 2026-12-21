import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Receipt, TrendingUp } from "lucide-react";
import {
  type Secao,
  type TipoSecao,
  listarSecoes,
  criarSecao,
  renomearSecao,
  excluirSecao,
} from "../services/secoesService";

// "visao" | "metas" | "nova" | id de uma seção
export type Aba = string;

interface SecoesCtx {
  secoes: Secao[];
  aba: Aba;
  setAba: (a: Aba) => void;
  secaoAtiva: Secao | null;
  erro: string | null;
  adicionar: (nome: string, tipo: TipoSecao) => Promise<void>;
  renomear: (s: Secao, nome: string) => Promise<void>;
  remover: (s: Secao) => Promise<void>;
}

const Ctx = createContext<SecoesCtx | null>(null);

export function SecoesProvider({ children }: { children: ReactNode }) {
  const [secoes, setSecoes] = useState<Secao[]>([]);
  const [aba, setAba] = useState<Aba>("visao");
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    listarSecoes()
      .then(setSecoes)
      .catch((e) => setErro(e?.message ?? "Erro ao carregar seções"));
  }, []);

  async function adicionar(nome: string, tipo: TipoSecao) {
    try {
      const nova = await criarSecao(nome, tipo);
      setSecoes((a) => [...a, nova]);
      setAba(nova.id);
      setErro(null);
    } catch (e: any) {
      setErro(e?.message ?? "Erro ao criar seção");
    }
  }

  async function renomear(s: Secao, nome: string) {
    if (!nome.trim()) return;
    try {
      await renomearSecao(s.id, nome);
      setSecoes((a) => a.map((x) => (x.id === s.id ? { ...x, nome: nome.trim() } : x)));
      setErro(null);
    } catch (e: any) {
      setErro(e?.message ?? "Erro ao renomear");
    }
  }

  async function remover(s: Secao) {
    try {
      await excluirSecao(s.id);
      setSecoes((a) => a.filter((x) => x.id !== s.id));
      setAba("visao");
      setErro(null);
    } catch (e: any) {
      setErro(e?.message ?? "Erro ao excluir");
    }
  }

  const secaoAtiva = secoes.find((s) => s.id === aba) ?? null;

  return (
    <Ctx.Provider value={{ secoes, aba, setAba, secaoAtiva, erro, adicionar, renomear, remover }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSecoes() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSecoes deve ser usado dentro de SecoesProvider");
  return c;
}

export function IconeSecao({ tipo, className = "h-4 w-4" }: { tipo: TipoSecao; className?: string }) {
  const Icone = tipo === "contas" ? Receipt : TrendingUp;
  return <Icone className={className} />;
}
