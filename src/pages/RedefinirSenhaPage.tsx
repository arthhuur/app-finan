import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { redefinirSenha, sair } from '../services/authService'
import { CampoSenha } from '../components/CampoSenha'

export default function RedefinirSenhaPage() {
  const navigate = useNavigate()
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)

    if (novaSenha.length < 8) {
      setErro('A senha deve ter pelo menos 8 caracteres.')
      return
    }
    if (novaSenha !== confirmacao) {
      setErro('As senhas não coincidem.')
      return
    }

    setEnviando(true)
    try {
      await redefinirSenha(novaSenha)
      await sair()
      navigate('/login', { replace: true })
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro inesperado.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Nova senha</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Escolha uma senha com pelo menos 8 caracteres.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Nova senha</span>
            <CampoSenha value={novaSenha} onChange={setNovaSenha} minLength={8} autoComplete="new-password" />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Confirmar nova senha</span>
            <CampoSenha value={confirmacao} onChange={setConfirmacao} minLength={8} autoComplete="new-password" />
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
            {enviando ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          <Link to="/login" className="font-semibold text-teal-700 hover:underline dark:text-teal-400">
            Voltar para o login
          </Link>
        </p>
      </div>
    </main>
  )
}
