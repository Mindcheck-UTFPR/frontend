import { useCallback, useEffect, useRef, useState } from 'react'

import { EVENTO_CHECKIN_ATUALIZADO, type DetalheCheckinAtualizado } from './checkinAtualizado'
import type { EstadoTelaInicial, ServicoTelaInicial } from './telaInicialServico'
import { servicoTelaInicial } from './telaInicialServico'
import type { DiaSemanaHumor, HumorDia } from './telaInicial'

const mapaHumor: Record<DetalheCheckinAtualizado['humor'], HumorDia> = {
  muito_baixo: 'muito_triste',
  baixo: 'triste',
  neutro: 'neutro',
  bom: 'bem',
  muito_bom: 'feliz',
}

export function useTelaInicial(servico: ServicoTelaInicial = servicoTelaInicial) {
  const [estado, setEstado] = useState<EstadoTelaInicial>({ status: 'loading' })

  const geracao = useRef(0)
  const cancelar = useCallback(() => { geracao.current++ }, [])
  const carregar = useCallback(async () => {
    const atual = ++geracao.current
    setEstado({ status: 'loading' })
    try {
      const proximo = await servico.carregar()
      if (geracao.current === atual) setEstado(proximo)
    } catch {
      if (geracao.current === atual) setEstado({ status: 'error', message: 'Não foi possível carregar o resumo. Confira sua conexão e tente novamente.' })
    }
  }, [servico])

  useEffect(() => {
    const tarefa = window.setTimeout(() => {
      void carregar()
    }, 0)

    return () => { window.clearTimeout(tarefa); cancelar() }
  }, [carregar, cancelar])

  useEffect(() => {
    const atualizar = (evento: Event) => {
      const custom = evento as CustomEvent<DetalheCheckinAtualizado>
      if (!custom.detail) return

      setEstado((estadoAtual) => {
        if (estadoAtual.status !== 'ready') return estadoAtual

        const detalhe = custom.detail

        const diasAtualizados: DiaSemanaHumor[] = estadoAtual.dados.diasSemana.map(
          (dia) => {
            const coincideComData = Boolean(detalhe.data && dia.data === detalhe.data)

            return coincideComData
              ? { ...dia, humor: mapaHumor[detalhe.humor] }
              : dia
          },
        )

        servico.atualizarComCheckin(diasAtualizados)

        return {
          status: 'ready',
          dados: {
            ...estadoAtual.dados,
            primeiroUso: false,
            sequenciaCheckins: diasAtualizados.some(dia => dia.atual && dia.data === detalhe.data)
              && !estadoAtual.dados.diasSemana.some(dia => dia.atual && dia.humor) && estadoAtual.dados.sequenciaCheckins !== null
              ? estadoAtual.dados.sequenciaCheckins + 1 : estadoAtual.dados.sequenciaCheckins,
            diasSemana: diasAtualizados,
          },
        }
      })
    }

    window.addEventListener(EVENTO_CHECKIN_ATUALIZADO, atualizar)
    return () => window.removeEventListener(EVENTO_CHECKIN_ATUALIZADO, atualizar)
  }, [servico])

  return { estado, recarregar: carregar }
}
