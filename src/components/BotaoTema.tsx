import { useTema } from '../hooks/useTema'

export function BotaoTema() {
  const { tema, alternarTema } = useTema()

  return (
    <button
      type="button"
      onClick={alternarTema}
      aria-label={tema === 'claro' ? 'Ativar modo escuro' : 'Ativar modo claro'}
      title={tema === 'claro' ? 'Modo escuro' : 'Modo claro'}
      className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-xl shadow-lg transition hover:scale-105 dark:border-gray-700 dark:bg-gray-800"
    >
      {tema === 'claro' ? '🌙' : '☀️'}
    </button>
  )
}
