import { useState } from 'react'

type CampoSenhaProps = {
  value: string
  onChange: (valor: string) => void
  autoComplete?: string
  minLength?: number
  required?: boolean
}

export function CampoSenha({
  value,
  onChange,
  autoComplete = 'current-password',
  minLength,
  required = true,
}: CampoSenhaProps) {
  const [visivel, setVisivel] = useState(false)

  return (
    <div className="relative mt-1">
      <input
        type={visivel ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-20 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400"
      >
        {visivel ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}
