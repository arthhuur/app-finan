import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { recuperarSenha } from '../services/authService'

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      await recuperarSenha(email)
      setEnviado(true)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro inesperado.')
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Confira seu e-mail</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Se o e-mail <strong className="break-all text-slate-900 dark:text-slate-100">{email}</strong> estiver
            cadastrado, você receberá um link para redefinir sua senha em alguns minutos.
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Não recebeu? Verifique a pasta de spam ou tente novamente.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
          >
            Voltar para o login
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Recuperar senha</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Informe seu e-mail e enviaremos um link para criar uma nova senha.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>

          {erro && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 dark:bg-teal-500 dark:hover:bg-teal-600"
          >
            {enviando ? 'Enviando...' : 'Enviar link'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          Lembrou a senha?{' '}
          <Link to="/login" className="font-semibold text-teal-700 hover:underline dark:text-teal-400">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  )
}
