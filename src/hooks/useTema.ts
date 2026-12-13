import { useEffect, useState } from 'react'

type Tema = 'claro' | 'escuro'

export function useTema() {
  const [tema, setTema] = useState<Tema>(() =>
    document.documentElement.classList.contains('dark') ? 'escuro' : 'claro'
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'escuro')
    localStorage.setItem('tema', tema)
  }, [tema])

  const alternarTema = () => setTema((t) => (t === 'claro' ? 'escuro' : 'claro'))

  return { tema, alternarTema }
}
