import { useEffect, useState, type FormEvent } from "react";
import type { Secao } from "../services/secoesService";
import {
  type Conta,
  type TipoConta,
  listarContasDoMes,
  listarAlertas,
  criarContas,
  marcarPago,
  excluirConta,
} from "../services/contasService";

const moeda = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataBR = (d: string) => d.split("-").reverse().join("/");

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";
const cardCls =
  "rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900";

export function SecaoContas({ secao }: { secao: Secao }) {
  const hoje = new Date();
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [contas, setContas] = useState<Conta[]>([]);
  const [alertas, setAlertas] = useState<Conta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [vencimento, setVencimento] = useState("");
  const [tipo, setTipo] = useState<TipoConta>("avulsa");
  const [quantidade, setQuantidade] = useState("2");
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    setErro(null);
    try {
      const [lista, avisos] = await Promise.all([
        listarContasDoMes(secao.id, ano, mes),
        listarAlertas(secao.id),
      ]);
      setContas(lista);
      setAlertas(avisos);
    } catch (e: any) {
      setErro(e?.message ?? "Erro desconhecido");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [secao.id, ano, mes]);

  function mudarMes(delta: number) {
    const d = new Date(ano, mes - 1 + delta, 1);
    setAno(d.getFullYear());
    setMes(d.getMonth() + 1);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    const v = Number(valor.replace(",", "."));
    if (!v || v <= 0 || !vencimento) {
      setErro("Informe um valor maior que zero e o prazo de vencimento.");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      await criarContas(secao.id, {
        descricao: descricao.trim() || `Conta ${contas.length + 1}`,
        valor: v,
        vencimento,
        tipo,
        quantidade: Number(quantidade),
      });
      setDescricao("");
      setValor("");
      setVencimento("");
      setTipo("avulsa");
      await carregar();
    } catch (e: any) {
      setErro(e?.message ?? "Erro ao salvar");
    } finally {
      setSalvando(false);
    }
  }

  async function alternarPago(c: Conta) {
    await marcarPago(c.id, !c.pago);
    carregar();
  }

  async function excluir(c: Conta) {
    if (c.tipo !== "avulsa" && window.confirm("Excluir TODAS as parcelas/meses desta conta?\n(Cancelar = excluir só esta)")) {
      await excluirConta(c, true);
      return carregar();
    }
    if (window.confirm(`Excluir "${c.descricao}" (${dataBR(c.vencimento)})?`)) {
      await excluirConta(c);
      carregar();
    }
  }

  const total = contas.reduce((s, c) => s + Number(c.valor), 0);
  const pago = contas.filter((c) => c.pago).reduce((s, c) => s + Number(c.valor), 0);
  const nomeMes = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  return (
    <div className="space-y-4">
      {alertas.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
          <strong>⚠️ Vencidas ou vencendo em até 3 dias:</strong>
          <ul className="mt-1 list-disc pl-5">
            {alertas.map((a) => (
              <li key={a.id}>
                {a.descricao}: {moeda(Number(a.valor))} ({dataBR(a.vencimento)})
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={salvar} className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <h3 className="font-semibold text-slate-900 sm:col-span-2 dark:text-slate-100">Nova conta</h3>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Descrição
          <input className={inputCls} placeholder={`Conta ${contas.length + 1}`} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Valor (R$)
          <input className={inputCls} inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Prazo de vencimento
          <input type="date" className={inputCls} value={vencimento} onChange={(e) => setVencimento(e.target.value)} />
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Tipo
          <select className={inputCls} value={tipo} onChange={(e) => setTipo(e.target.value as TipoConta)}>
            <option value="avulsa">Avulsa (uma vez)</option>
            <option value="fixa">Fixa (repete todo mês)</option>
            <option value="parcelada">Parcelada</option>
          </select>
        </label>
        {tipo !== "avulsa" && (
          <label className="text-sm text-slate-600 dark:text-slate-300">
            {tipo === "parcelada" ? "Nº de parcelas" : "Repetir por quantos meses"}
            <input type="number" min={1} className={inputCls} value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />
          </label>
        )}
        <div className="flex items-end sm:col-span-2">
          <button disabled={salvando} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 dark:bg-teal-500 dark:hover:bg-teal-600">
            {salvando ? "Salvando..." : "Adicionar conta"}
          </button>
        </div>
      </form>

      {erro && <p className="text-sm text-red-600 dark:text-red-400">{erro}</p>}

      <div className={cardCls}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button onClick={() => mudarMes(-1)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">◀</button>
            <strong className="capitalize text-slate-900 dark:text-slate-100">{nomeMes}</strong>
            <button onClick={() => mudarMes(1)} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">▶</button>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total {moeda(total)} · Pago {moeda(pago)} · <span className="font-semibold text-teal-600 dark:text-teal-400">Falta {moeda(total - pago)}</span>
          </p>
        </div>

        {carregando ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Carregando...</p>
        ) : contas.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Nenhuma conta neste mês.</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {contas.map((c) => (
              <li key={c.id} className={`flex items-center justify-between gap-3 py-2 ${c.pago ? "opacity-60" : ""}`}>
                <label className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                  <input type="checkbox" checked={c.pago} onChange={() => alternarPago(c)} className="accent-teal-600" />
                  <span className={c.pago ? "line-through" : ""}>
                    {c.descricao}
                    {c.parcela_numero && ` (${c.parcela_numero}/${c.parcela_total})`}
                    <span className="text-slate-500 dark:text-slate-400"> · vence {dataBR(c.vencimento)}</span>
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <strong className="text-sm text-slate-900 dark:text-slate-100">{moeda(Number(c.valor))}</strong>
                  <button onClick={() => excluir(c)} className="text-sm text-red-500 hover:text-red-400" title="Excluir">🗑️</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
