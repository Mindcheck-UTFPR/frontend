import { useCallback, useEffect, useState } from 'react'

import { EVENTO_CHECKIN_ATUALIZADO, type DetalheCheckinAtualizado } from './checkinAtualizado'
import type { EstadoTelaInicial, ServicoTelaInicial } from './telaInicialServico'
import { servicoTelaInicial } from './telaInicialServico'
import type { DiaSemanaHumor, HumorDia } from './telaInicial'

const mapaHumor: Record<DetalheCheckinAtualizado['humor'], HumorDia> = {
  muito_baixo: 'triste',
  baixo: 'triste',
  neutro: 'neutro',
  bom: 'bem',
  muito_bom: 'feliz',
}

export function useTelaInicial(servico: ServicoTelaInicial = servicoTelaInicial) {
  const [estado, setEstado] = useState<EstadoTelaInicial>({ status: 'loading' })

  const carregar = useCallback(async () => {
    setEstado({ status: 'loading' })
    setEstado(await servico.carregar())
  }, [servico])

  useEffect(() => {
    const tarefa = window.setTimeout(() => {
      void carregar()
    }, 0)

    return () => window.clearTimeout(tarefa)
  }, [carregar])

  useEffect(() => {
    const atualizar = (evento: Event) => {
      const custom = evento as CustomEvent<DetalheCheckinAtualizado>
      if (!custom.detail) return

      setEstado((estadoAtual) => {
        if (estadoAtual.status !== 'ready') return estadoAtual

        const detalhe = custom.detail
        const data = new Date(`${detalhe.data}T12:00:00`)
        const indiceSemana = Number.isNaN(data.getTime()) ? null : data.getDay()

        const diasAtualizados: DiaSemanaHumor[] = estadoAtual.dados.diasSemana.map(
          (dia, indice) => {
            const coincideComData = Boolean(detalhe.data && dia.data === detalhe.data)
            const coincideComFixture = indiceSemana === indice
            const fallbackAtual = indiceSemana === null && dia.atual

            return coincideComData || coincideComFixture || fallbackAtual
              ? { ...dia, humor: mapaHumor[detalhe.humor] }
              : dia
          },
        )

        servico.atualizarComCheckin(diasAtualizados)

        return {
          status: 'ready',
          dados: {
            ...estadoAtual.dados,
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
