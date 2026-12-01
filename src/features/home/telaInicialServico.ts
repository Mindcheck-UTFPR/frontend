import type { DiaSemanaHumor, FixtureTelaInicial } from './telaInicial'
import { CHAVE_FIXTURE_CHECKINS_TELA_INICIAL, fixtureTelaInicial } from './telaInicial'

export type EstadoTelaInicial =
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'ready'; dados: FixtureTelaInicial }

export interface ServicoTelaInicial {
  carregar(): Promise<EstadoTelaInicial>
  atualizarComCheckin(dias: DiaSemanaHumor[]): void
}

export const servicoTelaInicial: ServicoTelaInicial = {
  async carregar() {
    await Promise.resolve()

    if (typeof window === 'undefined') {
      return {
        status: 'ready',
        dados: {
          sequenciaCheckins: fixtureTelaInicial.sequenciaCheckins,
          diasSemana: fixtureTelaInicial.diasSemana.map((dia) => ({ ...dia })),
        },
      }
    }

    try {
      const salvo = window.sessionStorage.getItem(CHAVE_FIXTURE_CHECKINS_TELA_INICIAL)
      if (salvo) {
        const dias = JSON.parse(salvo) as DiaSemanaHumor[]
        if (Array.isArray(dias) && dias.length === 7) {
          return {
            status: 'ready',
            dados: {
              sequenciaCheckins: fixtureTelaInicial.sequenciaCheckins,
              diasSemana: dias,
            },
          }
        }
      }

      return {
        status: 'ready',
        dados: {
          sequenciaCheckins: fixtureTelaInicial.sequenciaCheckins,
          diasSemana: fixtureTelaInicial.diasSemana.map((dia) => ({ ...dia })),
        },
      }
    } catch {
      return {
        status: 'error',
        message: 'Não foi possível carregar o resumo inicial.',
      }
    }
  },

  atualizarComCheckin(dias) {
    if (typeof window === 'undefined') return

    try {
      window.sessionStorage.setItem(CHAVE_FIXTURE_CHECKINS_TELA_INICIAL, JSON.stringify(dias))
    } catch {
      // O estado em memória continua funcionando no componente/hook.
    }
  },
}
