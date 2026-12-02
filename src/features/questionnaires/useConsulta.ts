import { useEffect, useState } from 'react'
import { sessionStore } from '../auth/session'

export function useConsulta<T>(caminho: string) {
  const [estado, setEstado] = useState<{ caminho: string; dados: T | null; erro: string }>({ caminho: '', dados: null, erro: '' })
  useEffect(() => {
    let ativa = true
    void sessionStore.request<T>(caminho).then(dados => {
      if (ativa) setEstado({ caminho, dados, erro: '' })
    }).catch(causa => {
      if (ativa) setEstado({ caminho, dados: null, erro: causa instanceof Error ? causa.message : 'Não foi possível carregar os dados.' })
    })
    return () => { ativa = false }
  }, [caminho])
  return estado.caminho === caminho ? estado : { caminho, dados: null, erro: '' }
}
