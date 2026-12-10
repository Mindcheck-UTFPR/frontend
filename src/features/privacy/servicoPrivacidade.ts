import { sessionStore } from '../auth/session'

export type PedidoPrivacidade = {
  protocolo: string
  estado: 'recebido' | 'processando' | 'pronto' | 'concluido' | 'falhou'
  prazo: string
  resultado: string
}
export type EstadoPrivacidade = { exportacao: PedidoPrivacidade | null; exclusao: PedidoPrivacidade | null }
export interface ServicoPrivacidade {
  consultar(): Promise<EstadoPrivacidade>
  solicitarExportacao(): Promise<PedidoPrivacidade>
  baixarExportacao(protocolo: string): Promise<Blob>
  solicitarExclusao(): Promise<PedidoPrivacidade>
}
export const servicoPrivacidade: ServicoPrivacidade = {
  consultar: () => sessionStore.request<EstadoPrivacidade>('/privacidade'),
  solicitarExportacao: () => sessionStore.request<PedidoPrivacidade>('/privacidade/exportacao', { method: 'POST' }),
  async baixarExportacao(protocolo) {
    const dados = await sessionStore.request<unknown>(`/privacidade/exportacao/${encodeURIComponent(protocolo)}`)
    return new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
  },
  solicitarExclusao: () => sessionStore.request<PedidoPrivacidade>('/privacidade/exclusao', { method: 'POST', body: JSON.stringify({ confirmar: true }) }),
}
