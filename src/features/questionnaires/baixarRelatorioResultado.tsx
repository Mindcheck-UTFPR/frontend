import { useEffect, useRef, useState } from 'react'
import { Botao } from '../../componentes/atomos/botao'
import { AvisoErro } from '../../componentes/moleculas/avisoErro'
import { sessionStore } from '../auth/session'

export function BaixarRelatorioResultado({ avaliacaoId }: { avaliacaoId: number }) {
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const pendente = useRef(false)
  const ativo = useRef(false)

  useEffect(() => {
    ativo.current = true
    return () => { ativo.current = false }
  }, [])

  async function baixar() {
    if (pendente.current) return
    pendente.current = true
    setOcupado(true)
    setErro('')
    setMensagem('')
    try {
      const arquivo = await sessionStore.requestPdf(`/avaliacoes/${encodeURIComponent(avaliacaoId)}/relatorio.pdf`)
      if (!ativo.current) return
      const url = URL.createObjectURL(arquivo)
      const link = document.createElement('a')
      link.href = url
      link.download = 'mindcheck-relatorio.pdf'
      document.body.appendChild(link)
      try {
        link.click()
      } finally {
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      setMensagem('Download do relatório iniciado.')
    } catch (causa) {
      if (ativo.current) setErro(causa instanceof Error ? causa.message : 'Não foi possível baixar o relatório. Tente novamente.')
    } finally {
      pendente.current = false
      if (ativo.current) setOcupado(false)
    }
  }

  return (
    <>
      <Botao type="button" disabled={ocupado} aria-busy={ocupado} onClick={() => void baixar()}>
        {ocupado ? 'Preparando PDF…' : 'Baixar relatório em PDF'}
      </Botao>
      <AvisoErro message={erro} />
      {mensagem && <p role="status">{mensagem}</p>}
    </>
  )
}
