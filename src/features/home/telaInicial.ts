export type HumorDia = 'muito_triste' | 'triste' | 'neutro' | 'feliz' | 'bem' | null
export type DiaSemanaHumor = { rotulo: string; data?: string; humor: HumorDia; atual: boolean }
export type FixtureTelaInicial = { sequenciaCheckins: number | null; diasSemana: DiaSemanaHumor[]; primeiroUso?: boolean }
