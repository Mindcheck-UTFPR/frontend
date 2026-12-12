import { sessionStore } from '../auth/session'

export type HumorDashboard = 'muito_baixo' | 'baixo' | 'neutro' | 'bom' | 'muito_bom'
export type MarcoQuestionario = { etapa: string; data: string; pontuacao: number; faixaRotulo: string }
export type ResumoDashboard = {
  periodo: { mes: string | null; dataInicio: string; dataFim: string; diasTotais: number }
  resumo: { diasRegistrados: number; humorPredominante: HumorDashboard | null; mediaIntensidade: number | null; mediaSonoHoras: number | null }
  serieHumor: { data: string; humor: HumorDashboard; intensidade: number | null }[]
  serieSono: { data: string; horas: number; abaixoMinimo: boolean }[]
  fatores: {
    sonoHoras: { media: number | null; registros: number }
    estudou: { diasSim: number; diasNao: number; totalDiasPeriodo: number }
    atividadeFisica: { diasSim: number; diasNao: number; totalDiasPeriodo: number }
    relacoes: { media: number | null; registros: number }
  }
  evolucaoQuestionarios: { questionarioId: number; questionarioNome: string; marcos: MarcoQuestionario[] }[]
  primeiroRegistro: { data: string; humor: HumorDashboard; sonoHoras: number | null; estudou: boolean | null; atividadeFisica: boolean | null } | null
}
export interface ServicoDashboard {
  carregar(periodo?: { inicio: string; fim: string } | { mes: string }): Promise<ResumoDashboard>
}
export const servicoDashboard: ServicoDashboard = {
  async carregar(periodo) {
    const params = new URLSearchParams()
    if (periodo && 'mes' in periodo) params.set('mes', periodo.mes)
    else if (periodo) {
      params.set('dataInicio', periodo.inicio)
      params.set('dataFim', periodo.fim)
    }
    const consulta = params.toString()
    return sessionStore.request<ResumoDashboard>(`/dashboard/resumo${consulta ? `?${consulta}` : ''}`)
  },
}

export const rotulosHumorDashboard: Record<HumorDashboard, string> = {
  muito_baixo: 'Muito mal', baixo: 'Mal', neutro: 'Regular', bom: 'Bem', muito_bom: 'Muito bem',
}

export function fatoresDoResumo(resumo: ResumoDashboard) {
  const estudo = resumo.fatores.estudou
  const atividade = resumo.fatores.atividadeFisica
  const percentual = (parte: number, total: number) => (total === 0 ? null : Math.round((parte / total) * 100))
  return [
    { nome: 'Sono' as const, percentual: resumo.fatores.sonoHoras.media === null ? null : Math.round((resumo.fatores.sonoHoras.media / 24) * 100), texto: resumo.fatores.sonoHoras.media === null ? 'Sem dados' : `${resumo.fatores.sonoHoras.media} h em média` },
    { nome: 'Estudo' as const, percentual: percentual(estudo.diasSim, estudo.totalDiasPeriodo), texto: `${estudo.diasSim}/${estudo.totalDiasPeriodo} dias` },
    { nome: 'Atividade física' as const, percentual: percentual(atividade.diasSim, atividade.totalDiasPeriodo), texto: `${atividade.diasSim}/${atividade.totalDiasPeriodo} dias` },
    { nome: 'Humor' as const, percentual: percentual(resumo.resumo.diasRegistrados, resumo.periodo.diasTotais), texto: resumo.resumo.humorPredominante ? rotulosHumorDashboard[resumo.resumo.humorPredominante] : 'Sem dados' },
    { nome: 'Relações' as const, percentual: resumo.fatores.relacoes.media === null ? null : Math.round((resumo.fatores.relacoes.media / 5) * 100), texto: resumo.fatores.relacoes.media === null ? 'Sem dados' : `${resumo.fatores.relacoes.media} em média` },
  ]
}
