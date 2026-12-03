// FIXTURE TEMPORÁRIA — MIND-69/MIND-27
// Dados fictícios para visualização enquanto MIND-26/MIND-64 não entregarem o contrato.

export type FatorDashboard = {
  nome: 'Sono' | 'Estudo' | 'Atividade física' | 'Humor' | 'Relações'
  percentual: number | null
  texto?: string
}

export const fixtureFatoresDashboard: FatorDashboard[] = [
  { nome: 'Sono', percentual: null },
  { nome: 'Estudo', percentual: null },
  { nome: 'Atividade física', percentual: null },
  { nome: 'Humor', percentual: null },
]
