export type HumorDia = 'triste' | 'neutro' | 'feliz' | 'bem' | null

export type DiaSemanaHumor = {
  rotulo: string
  data?: string
  humor: HumorDia
  atual: boolean
}

export type FixtureTelaInicial = {
  sequenciaCheckins: number
  diasSemana: DiaSemanaHumor[]
}

// Fixture temporária da MIND-123. Substituir pelos dados da MIND-26.
export const fixtureTelaInicial: FixtureTelaInicial = {
  sequenciaCheckins: 3,
  diasSemana: [
    { rotulo: 'DOM', data: '2026-11-29', humor: 'feliz', atual: false },
    { rotulo: 'SEG', data: '2026-11-30', humor: 'neutro', atual: false },
    { rotulo: 'TER', data: '2026-12-01', humor: 'triste', atual: false },
    { rotulo: 'QUA', data: '2026-12-02', humor: null, atual: false },
    { rotulo: 'QUI', data: '2026-12-03', humor: null, atual: true },
    { rotulo: 'SEX', data: '2026-12-04', humor: null, atual: false },
    { rotulo: 'SAB', data: '2026-12-05', humor: null, atual: false },
  ],
}

export const CHAVE_FIXTURE_CHECKINS_TELA_INICIAL = 'mindcheck:home:weekly-fixture'

export function obterDiasTelaInicial(): DiaSemanaHumor[] {
  if (typeof window === 'undefined') return fixtureTelaInicial.diasSemana.map((dia) => ({ ...dia }))

  try {
    const salvo = window.sessionStorage.getItem(CHAVE_FIXTURE_CHECKINS_TELA_INICIAL)
    if (salvo) {
      const interpretado = JSON.parse(salvo) as DiaSemanaHumor[]
      if (Array.isArray(interpretado) && interpretado.length === 7) return interpretado
    }
  } catch {
    // Mantém a fixture temporária se o storage estiver indisponível.
  }

  return fixtureTelaInicial.diasSemana.map((dia) => ({ ...dia }))
}

export function salvarDiasTelaInicial(dias: DiaSemanaHumor[]) {
  if (typeof window === 'undefined') return

  try {
    window.sessionStorage.setItem(CHAVE_FIXTURE_CHECKINS_TELA_INICIAL, JSON.stringify(dias))
  } catch {
    // O estado em memória continua funcionando no mesmo componente.
  }
}
