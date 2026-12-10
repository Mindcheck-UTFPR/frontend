import { ApiError, http, jsonBody } from '../../shared/api/http'

export interface ServicoRecuperacao {
  solicitar(email: string): Promise<{ tentarNovamenteEm: number }>
  redefinir(dados: { token: string; senha: string }): Promise<void>
}
export class ErroRecuperacao extends Error {
  constructor(readonly motivo: 'indisponivel' | 'link_invalido' | 'limite', readonly segundos = 0) {
    super(motivo)
  }
}

function falha(erro: unknown): never {
  if (erro instanceof ApiError && erro.status === 429) {
    const segundos = Number(erro.fields.tentarNovamenteEm)
    throw new ErroRecuperacao('limite', Number.isFinite(segundos) && segundos > 0 ? Math.min(3600, segundos) : 60)
  }
  if (erro instanceof ApiError && erro.code === 'TOKEN_INVALIDO') throw new ErroRecuperacao('link_invalido')
  throw new ErroRecuperacao('indisponivel')
}

export const servicoRecuperacao: ServicoRecuperacao = {
  async solicitar(email) {
    try {
      return await http<{ tentarNovamenteEm: number }>('/auth/recuperacao', jsonBody({ email }))
    } catch (erro) {
      falha(erro)
    }
  },
  async redefinir(dados) {
    try {
      await http<void>('/auth/recuperacao/confirmar', jsonBody(dados))
    } catch (erro) {
      falha(erro)
    }
  },
}
