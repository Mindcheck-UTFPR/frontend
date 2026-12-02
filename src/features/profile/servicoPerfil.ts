import { sessionStore } from '../auth/session'
export type DadosPerfil = { nome: string; email: string }
export interface ServicoPerfil {
  salvar(dados: DadosPerfil): Promise<DadosPerfil>
  alterarSenha(dados: { senhaAtual: string; novaSenha: string }): Promise<void>
}
export const servicoPerfil: ServicoPerfil = {
  async salvar(dados) {
    const { usuario } = await sessionStore.request<{ usuario: DadosPerfil }>('/auth/me', { method: 'PATCH', body: JSON.stringify(dados) })
    return usuario
  },
  async alterarSenha(dados) {
    await sessionStore.request('/auth/senha', { method: 'POST', body: JSON.stringify(dados) })
  },
}
