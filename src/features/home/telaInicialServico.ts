import { servicoHistorico } from '../history/servicoHistorico'
import type { DiaSemanaHumor, FixtureTelaInicial, HumorDia } from './telaInicial'
export type EstadoTelaInicial =
  | { status: 'loading' } | { status: 'empty' }
  | { status: 'error'; message: string } | { status: 'ready'; dados: FixtureTelaInicial }
export interface ServicoTelaInicial {
  carregar(): Promise<EstadoTelaInicial>
  atualizarComCheckin(dias: DiaSemanaHumor[]): void
}
export const mapaHumor = {
  muito_baixo: 'muito_triste', baixo: 'triste', neutro: 'neutro', bom: 'bem', muito_bom: 'feliz',
} satisfies Record<string, HumorDia>
export function diasDaSemana(agora = new Date()): DiaSemanaHumor[] {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora)
  const data = new Date(`${hoje}T12:00:00Z`)
  const domingo = new Date(data)
  domingo.setUTCDate(data.getUTCDate() - data.getUTCDay())
  return ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map((rotulo, indice) => {
    const dia = new Date(domingo)
    dia.setUTCDate(domingo.getUTCDate() + indice)
    const iso = dia.toISOString().slice(0, 10)
    return { rotulo, data: iso, humor: null, atual: iso === hoje }
  })
}
function diaAnterior(data: string) {
  const dia = new Date(`${data}T12:00:00Z`)
  dia.setUTCDate(dia.getUTCDate() - 1)
  return dia.toISOString().slice(0, 10)
}

async function carregarRegistros(hoje: string) {
  const filtros = { inicio: '', fim: hoje, humor: '', pagina: 1, limite: 31 }
  let lote = await servicoHistorico.listar(filtros)
  const recentes = lote.registros
  let esperado = recentes[0]?.data === hoje ? hoje : diaAnterior(hoje)
  let sequencia = 0
  while (lote.registros.length) {
    for (const registro of lote.registros) {
      if (registro.data !== esperado) return { recentes, sequencia }
      sequencia++
      esperado = diaAnterior(esperado)
    }
    if (!lote.temProxima) break
    lote = await servicoHistorico.listar({ ...filtros, fim: esperado })
  }
  return { recentes, sequencia }
}

export const servicoTelaInicial: ServicoTelaInicial = {
  async carregar() {
    const dias = diasDaSemana()
    const hoje = dias.find((dia) => dia.atual)!.data!
    const { recentes, sequencia } = await carregarRegistros(hoje)
    return { status: 'ready', dados: {
      primeiroUso: recentes.length === 0,
      sequenciaCheckins: sequencia,
      diasSemana: dias.map((dia) => {
        const registro = recentes.find((item) => item.data === dia.data)
        return { ...dia, humor: registro ? mapaHumor[registro.humor] : null }
      }),
    } }
  },
  // A API é a fonte de dados; nenhum humor é persistido no navegador.
  atualizarComCheckin() {},
}
