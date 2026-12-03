type EstadoVazioProps = {
  onCriar: () => void;
};

export function EstadoVazio({ onCriar }: EstadoVazioProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
      <h2 className="font-semibold text-slate-900">Nenhuma meta ainda</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">
        Crie sua primeira meta financeira para começar a acompanhar seus
        objetivos, como uma viagem ou uma reserva de emergência.
      </p>
      <button
        type="button"
        onClick={onCriar}
        className="mt-5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
      >
        Criar primeira meta
      </button>
    </div>
  );
}
