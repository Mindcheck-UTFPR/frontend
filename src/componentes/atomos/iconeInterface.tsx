export type NomeIcone = 'calendario' | 'baixo' | 'esquerda' | 'direita' | 'check' | 'fechar' | 'filtro' | 'pessoa' | 'arquivo' | 'grafico' | 'relogio' | 'foguinho'
export function IconeInterface({ nome, tamanho = 20 }: { nome: NomeIcone; tamanho?: number }) {
  const caminhos = {
    calendario: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h.01M12 15h.01M16 15h.01"/></>,
    baixo: <path d="m6 9 6 6 6-6"/>,
    esquerda: <path d="m14 6-6 6 6 6"/>,
    direita: <path d="m10 6 6 6-6 6"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    fechar: <path d="m6 6 12 12M18 6 6 18"/>,
    pessoa: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
    filtro: <><path d="M4 7h16M7 12h10M10 17h4"/><circle cx="8" cy="7" r="2" fill="currentColor"/></>,
    arquivo: <><path d="M6 3h9l3 3v15H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/></>,
    grafico: <><path d="M4 20V10m5 10V6m5 14v-7m5 7V4"/><path d="M3 20h18"/></>,
    relogio: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>,
    foguinho: <path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-5-9-.6-1-.8-2-.8-4-2.9 1.6-4.2 4.6-3.8 7.6.2 1.5-.1 2.6-1.3 2.6-1.1 0-1.5-1.1-1.6-2.2A8 8 0 0 0 5 15a7 7 0 0 0 7 7Z"/>,
  }
  return <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{caminhos[nome]}</svg>
}
