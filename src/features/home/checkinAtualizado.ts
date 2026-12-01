export const EVENTO_CHECKIN_ATUALIZADO = 'mindcheck:checkin-atualizado'

export type DetalheCheckinAtualizado = {
  data: string
  humor: 'muito_baixo' | 'baixo' | 'neutro' | 'bom' | 'muito_bom'
}

export function notificarCheckinAtualizado(detalhe: DetalheCheckinAtualizado) {
  window.dispatchEvent(new CustomEvent<DetalheCheckinAtualizado>(EVENTO_CHECKIN_ATUALIZADO, {
    detail: detalhe,
  }))
}
