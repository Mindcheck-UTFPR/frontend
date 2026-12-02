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
export const servicoTelaInicial: ServicoTelaInicial = {
  async carregar() {
    const dias = diasDaSemana()
    const hoje = dias.find((dia) => dia.atual)!.data!
    const { registros } = await servicoHistorico.listar({ inicio: dias[0].data!, fim: hoje, humor: '', pagina: 1 })
    return { status: 'ready', dados: {
      // Não inferir sequência a partir de uma semana parcial.
      sequenciaCheckins: null,
      diasSemana: dias.map((dia) => {
        const registro = registros.find((item) => item.data === dia.data)
        return { ...dia, humor: registro ? mapaHumor[registro.humor] : null }
      }),
    } }
  },
  // A API é a fonte de dados; nenhum humor é persistido no navegador.
  atualizarComCheckin() {},
}
