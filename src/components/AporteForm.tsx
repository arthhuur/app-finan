import { useState } from "react";

type AporteFormProps = {
  valorAtual: number;
  onSalvar: (novoValor: number) => Promise<string | null>;
  onCancelar: () => void;
};

export function AporteForm({ valorAtual, onSalvar, onCancelar }: AporteFormProps) {
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);

    const aporte = Number(valor);
    if (!(aporte > 0)) {
      setErro("O aporte deve ser maior que zero.");
      return;
    }

    setEnviando(true);
    try {
      const msgErro = await onSalvar(valorAtual + aporte);
      if (msgErro) setErro(msgErro);
    } catch {
      setErro("Não foi possível registrar o aporte. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-3 flex flex-wrap items-center gap-2"
    >
      <input
        type="number"
        step="0.01"
        min="0"
        placeholder="Valor do aporte"
        value={valor}
        onChange={(e) => {
          setValor(e.target.value);
          setErro(null);
        }}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
      />
      <button
        type="submit"
        disabled={enviando}
        className="rounded-lg bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 dark:bg-teal-500 dark:hover:bg-teal-600"
      >
        {enviando ? "..." : "Somar"}
      </button>
      <button
        type="button"
        onClick={onCancelar}
        className="rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        ✕
      </button>
      {erro && <p className="w-full text-sm text-red-600 dark:text-red-400">{erro}</p>}
    </form>
  );
}
