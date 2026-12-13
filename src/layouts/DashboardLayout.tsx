import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { SecoesProvider, useSecoes, iconeSecao } from "../contexts/SecoesContext";

function itemCls(ativo: boolean) {
  return `flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
    ativo
      ? "bg-teal-600 text-white dark:bg-teal-500"
      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
  }`;
}

function Navegacao() {
  const { secoes, aba, setAba } = useSecoes();
  const navigate = useNavigate();

  async function sair() {
    await supabase.auth.signOut();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white p-4 md:min-h-screen md:w-56 md:border-b-0 md:border-r dark:border-slate-800 dark:bg-slate-900">
      <span className="mb-4 text-lg font-bold text-teal-600 dark:text-teal-400">Finan</span>

      <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        <button className={itemCls(aba === "visao")} onClick={() => setAba("visao")}>
          🏠 Visão geral
        </button>

        <p className="mt-4 hidden px-3 text-xs font-semibold uppercase tracking-wide text-slate-400 md:block dark:text-slate-500">
          Minhas seções
        </p>

        <button className={itemCls(aba === "metas")} onClick={() => setAba("metas")}>
          🎯 Metas
        </button>
        {secoes.map((s) => (
          <button key={s.id} className={itemCls(aba === s.id)} onClick={() => setAba(s.id)}>
            {iconeSecao(s.tipo)} <span className="truncate">{s.nome}</span>
          </button>
        ))}
        <button
          onClick={() => setAba("nova")}
          className="mt-1 whitespace-nowrap rounded-lg border border-dashed border-slate-400 px-3 py-2 text-left text-sm text-slate-600 hover:border-teal-500 hover:text-teal-600 dark:border-slate-600 dark:text-slate-300"
        >
          + Nova seção
        </button>
      </nav>

      <button onClick={sair} className="mt-auto hidden pt-6 text-left text-sm text-slate-500 hover:text-red-500 md:block dark:text-slate-400">
        Sair
      </button>
    </aside>
  );
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SecoesProvider>
      <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row dark:bg-slate-950">
        <Navegacao />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </SecoesProvider>
  );
}
