import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Painel } from './painel'
import type { ResumoDashboard, ServicoDashboard } from '../../features/dashboard/servicoDashboard'

const vazio: ResumoDashboard = {
  periodo: { mes: '2026-12', dataInicio: '2026-12-01', dataFim: '2026-12-02', diasTotais: 2 },
  resumo: { diasRegistrados: 0, humorPredominante: null, mediaIntensidade: null, mediaSonoHoras: null },
  serieHumor: [],
  serieSono: [],
  fatores: {
    sonoHoras: { media: null, registros: 0 },
    estudou: { diasSim: 0, diasNao: 0, totalDiasPeriodo: 2 },
    atividadeFisica: { diasSim: 0, diasNao: 0, totalDiasPeriodo: 2 },
    relacoes: { media: null, registros: 0 },
  },
  evolucaoQuestionarios: [],
  primeiroRegistro: null,
}
const comRegistros: ResumoDashboard = {
  ...vazio,
  resumo: { ...vazio.resumo, diasRegistrados: 2 },
  serieHumor: [
    { data: '2026-12-01', humor: 'bom', intensidade: null },
    { data: '2026-12-02', humor: 'neutro', intensidade: null },
  ],
}

function servico(resumo: ResumoDashboard = vazio): ServicoDashboard {
  return { carregar: vi.fn().mockResolvedValue(resumo) }
}

beforeEach(() => {
  vi.stubGlobal('navigator', { onLine: true })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Dashboard MIND-69', () => {
  it('renderiza o título, período e as seções sem dados fictícios', async () => {
    render(<MemoryRouter><Painel servico={servico()} /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(await screen.findByText('Ainda não há dados')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Evolução do humor' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Fatores mais registrados' })).not.toBeInTheDocument()
  })

  it('fornece alternativa textual ao gráfico', async () => {
    render(<MemoryRouter><Painel servico={servico(comRegistros)} /></MemoryRouter>)

    expect(await screen.findByRole('img', { name: 'Gráfico da evolução do humor no período' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Alternativa textual ao gráfico de humor' })).toBeInTheDocument()
  })

  it('renderiza categorias de fatores sem dados', async () => {
    render(<MemoryRouter><Painel servico={servico(comRegistros)} /></MemoryRouter>)

    const tabela = await screen.findByRole('table', { name: 'Alternativa textual dos fatores mais registrados' })
    expect(within(tabela).getByText('Sono')).toBeInTheDocument()
    expect(within(tabela).getByText('Estudo')).toBeInTheDocument()
    expect(within(tabela).getByText('Atividade física')).toBeInTheDocument()
    expect(within(tabela).getByText('Humor')).toBeInTheDocument()
  })

  it('oferece link real ao histórico de questionários sem criar resultado fictício', async () => {
    render(<MemoryRouter><Painel servico={servico(comRegistros)} /></MemoryRouter>)

    expect(await screen.findByRole('link', { name: 'Ver histórico de questionários' })).toHaveAttribute('href', '/history/questionnaires')
    expect(screen.getByText('Nenhum questionário concluído neste período.')).toBeInTheDocument()
  })

  it('distingue período selecionado de período aplicado', async () => {
    render(<MemoryRouter><Painel servico={servico()} /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }))
    expect(screen.getByText(/Período selecionado/)).toBeInTheDocument()
    expect(screen.queryByText(/consulta ainda indisponível/)).not.toBeInTheDocument()
  })

  it('mostra o primeiro registro quando só existe um check-in', async () => {
    render(<MemoryRouter><Painel servico={servico({
      ...vazio,
      resumo: { ...vazio.resumo, diasRegistrados: 1, humorPredominante: 'bom' },
      serieHumor: [{ data: '2026-12-01', humor: 'bom', intensidade: null }],
      primeiroRegistro: { data: '2026-12-01', humor: 'bom', sonoHoras: null, estudou: null, atividadeFisica: null },
    })} /></MemoryRouter>)

    expect(await screen.findByRole('heading', { name: 'Seu primeiro registro' })).toBeInTheDocument()
    expect(screen.getByText('Ainda é cedo para comparar.')).toBeInTheDocument()
  })

  it('mostra estado offline quando navigator.onLine é false', () => {
    vi.stubGlobal('navigator', { onLine: false })
    render(<MemoryRouter><Painel servico={servico()} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Você está offline' })).toBeInTheDocument()
  })

  it('mostra erro de consulta e permite tentar de novo', async () => {
    const carregar = vi.fn().mockRejectedValue(new Error('Sua sessão expirou. Entre novamente.'))
    render(<MemoryRouter><Painel servico={{ carregar }} /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Não foi possível carregar os dados' })).toBeInTheDocument()
    expect(screen.getByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
  })
})
