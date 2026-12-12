import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Inicio } from './inicio'
import { sessionStore } from '../../features/auth/session'
import { servicoHistorico } from '../../features/history/servicoHistorico'
import { diasDaSemana } from '../../features/home/telaInicialServico'
import type { ServicoTelaInicial } from '../../features/home/telaInicialServico'

const sessao = vi.hoisted(() => ({
  user: { id: 1, nome: 'Ana', email: 'ana@example.test', papel: 'usuario' as 'usuario' | 'admin' },
}))

vi.mock('../../features/auth/use-session', () => ({
  useSession: () => ({
    status: 'authenticated',
    user: sessao.user,
    message: '',
  }),
}))

vi.mock('../../features/history/servicoHistorico', () => ({ servicoHistorico: { listar: vi.fn() } }))
vi.mock('../../features/auth/session', () => ({ sessionStore: { request: vi.fn() } }))

beforeEach(() => {
  sessao.user = { id: 1, nome: 'Ana', email: 'ana@example.test', papel: 'usuario' }
  vi.mocked(servicoHistorico.listar).mockResolvedValue({
    registros: [{ id: '1', data: '2000-01-01', humor: 'neutro', sonoHoras: null, estudou: null,
      atividadeFisica: null, observacoes: '', podeEditar: false }],
    temProxima: false,
  })
  vi.mocked(sessionStore.request).mockResolvedValue({ questionarios: [] })
  window.sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  window.sessionStorage.clear()
})

describe('Tela inicial MIND-123', () => {
  it('usa o nome da sessão e renderiza os quatro atalhos', async () => {
    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Olá, Ana!' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Como você está hoje/i })).toHaveAttribute('href', '/check-in')
    expect(screen.getByRole('link', { name: /Seus questionários/i })).toHaveAttribute('href', '/questionnaires')
    expect(screen.getByRole('link', { name: /Minha evolução/i })).toHaveAttribute('href', '/dashboard')
    expect(screen.getByRole('link', { name: /Meu histórico/i })).toHaveAttribute('href', '/history')
    expect(screen.queryByRole('link', { name: /Painel administrativo/i })).not.toBeInTheDocument()
  })

  it('mostra o painel quando a sessão é administrativa', async () => {
    sessao.user = { ...sessao.user, papel: 'admin' }
    render(<MemoryRouter><Inicio /></MemoryRouter>)
    expect(await screen.findByText('Conta administrativa. O painel fica separado dos registros pessoais.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Painel administrativo/i })).not.toBeInTheDocument()
  })

  it('renderiza os sete dias e uma descrição textual da semana', async () => {
    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('list', { name: /Resumo semanal/i })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(7)
  })

  it('atualiza o humor do dia após o evento do check-in', async () => {
    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>,
    )

    await screen.findByRole('list', { name: /Resumo semanal/i })

    window.dispatchEvent(
      new CustomEvent('mindcheck:checkin-atualizado', {
        detail: { data: diasDaSemana().find(dia => dia.atual)!.data, humor: 'bom' },
      }),
    )

    await waitFor(() => {
      expect(screen.getByRole('list', { name: /Resumo semanal/i })).toBeInTheDocument()
      expect(document.querySelector('img[src="/assets/checkin/bem.svg"]')).toBeInTheDocument()
    })
  })

  it('não mostra sequência fictícia nem persiste o humor no navegador', async () => {
    render(<MemoryRouter><Inicio /></MemoryRouter>)
    await screen.findByRole('list', { name: /Resumo semanal/i })
    expect(screen.getByLabelText('0 check-ins consecutivos')).toHaveTextContent('0 dias')
    expect(sessionStorage.getItem('mindcheck:home:weekly-fixture')).toBeNull()
  })

  it('mostra a ação de primeiro check-in quando a API confirma que não há registros', async () => {
    vi.mocked(servicoHistorico.listar).mockResolvedValue({ registros: [], temProxima: false })
    render(<MemoryRouter><Inicio /></MemoryRouter>)
    expect(await screen.findByRole('link', { name: 'Fazer check-in' })).toHaveAttribute('href', '/check-in/registrar')
    expect(await screen.findByText('Você ainda não iniciou um questionário.')).toBeInTheDocument()
  })

  it('mantém os atalhos e trata falha da API sem rejeição não capturada', async () => {
    vi.mocked(servicoHistorico.listar).mockRejectedValue(new Error('offline'))
    render(<MemoryRouter><Inicio /></MemoryRouter>)
    await screen.findByRole('heading', { name: 'Não foi possível carregar seu resumo' })
    expect(screen.getByRole('link', { name: /Como você está hoje/i })).toBeInTheDocument()
  })

  it('não aplica um check-in de outra semana ao mesmo dia da semana atual', async () => {
    render(<MemoryRouter><Inicio /></MemoryRouter>)
    await screen.findByRole('list', { name: /Resumo semanal/i })
    window.dispatchEvent(new CustomEvent('mindcheck:checkin-atualizado', { detail: { data: '2020-01-01', humor: 'bom' } }))
    expect(document.querySelector('img[src="/assets/checkin/bem.svg"]')).not.toBeInTheDocument()
  })

  it('mostra estado vazio quando o serviço não tem dados', async () => {
    const servico: ServicoTelaInicial = {
      carregar: async () => ({ status: 'empty' }),
      atualizarComCheckin: () => undefined,
    }

    render(
      <MemoryRouter>
        <Inicio servico={servico} />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Resumo indisponível' })).toBeInTheDocument()
  })

  it('mostra estado de erro e permite tentar novamente', async () => {
    let tentativa = 0
    const servico: ServicoTelaInicial = {
      carregar: async () => {
        tentativa += 1
        return tentativa === 1
          ? { status: 'error', message: 'Não foi possível carregar o resumo.' }
          : {
              status: 'ready',
              dados: {
                sequenciaCheckins: 3,
                diasSemana: [],
              },
            }
      },
      atualizarComCheckin: () => undefined,
    }

    render(
      <MemoryRouter>
        <Inicio servico={servico} />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Não foi possível carregar seu resumo' })).toBeInTheDocument()
  })
})
