import { useEffect, useState, type FormEvent } from "react";

type InputDialogProps = {
  aberto: boolean;
  titulo: string;
  label: string;
  valorInicial?: string;
  textoConfirmar?: string;
  carregando?: boolean;
  onConfirmar: (valor: string) => void;
  onCancelar: () => void;
};

export function InputDialog({
  aberto,
  titulo,
  label,
  valorInicial = "",
  textoConfirmar = "Salvar",
  carregando = false,
  onConfirmar,
  onCancelar,
}: InputDialogProps) {
  const [valor, setValor] = useState(valorInicial);

  useEffect(() => {
    if (aberto) setValor(valorInicial);
  }, [aberto, valorInicial]);

  useEffect(() => {
    if (!aberto) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !carregando) onCancelar();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [aberto, carregando, onCancelar]);

  if (!aberto) return null;

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (valor.trim()) onConfirmar(valor.trim());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 dark:bg-black/60"
      onClick={carregando ? undefined : onCancelar}
    >
      <form
        role="dialog"
        aria-modal="true"
        onSubmit={enviar}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg dark:bg-slate-900 dark:ring-1 dark:ring-slate-800"
      >
        <h2 className="font-semibold text-slate-900 dark:text-slate-100">{titulo}</h2>
        <label className="mt-3 block text-sm text-slate-600 dark:text-slate-300">
          {label}
          <input
            autoFocus
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            disabled={carregando}
            className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={carregando || !valor.trim()}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 dark:bg-teal-500 dark:hover:bg-teal-600"
          >
            {carregando ? "Salvando..." : textoConfirmar}
          </button>
        </div>
      </form>
    </div>
  );
}
