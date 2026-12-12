import { useEffect, useState } from 'react'
import { sessionStore } from '../auth/session'

export function useConsulta<T>(caminho: string) {
  const [tentativa, setTentativa] = useState(0)
  const [estado, setEstado] = useState<{ caminho: string; tentativa: number; dados: T | null; erro: string }>({ caminho: '', tentativa: 0, dados: null, erro: '' })
  useEffect(() => {
    let ativa = true
    void sessionStore.request<T>(caminho).then(dados => {
      if (ativa) setEstado({ caminho, tentativa, dados, erro: '' })
    }).catch(causa => {
      if (ativa) setEstado({ caminho, tentativa, dados: null, erro: causa instanceof Error ? causa.message : 'Não foi possível carregar os dados.' })
    })
    return () => { ativa = false }
  }, [caminho, tentativa])
  const atual = estado.caminho === caminho && estado.tentativa === tentativa ? estado : { caminho, dados: null, erro: '' }
  return { ...atual, tentarNovamente: () => setTentativa(valor => valor + 1) }
}
