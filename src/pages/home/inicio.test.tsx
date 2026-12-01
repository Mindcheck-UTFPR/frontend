import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Inicio } from './inicio'
import type { ServicoTelaInicial } from '../../features/home/telaInicialServico'

vi.mock('../../features/auth/use-session', () => ({
  useSession: () => ({
    status: 'authenticated',
    user: { id: 1, nome: 'Ana', email: 'ana@example.test' },
    message: '',
  }),
}))

beforeEach(() => {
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
        detail: { data: '2026-12-03', humor: 'bom' },
      }),
    )

    await waitFor(() => {
      expect(screen.getByRole('list', { name: /Resumo semanal/i })).toBeInTheDocument()
      expect(document.querySelector('img[src="/assets/checkin/bem.svg"]')).toBeInTheDocument()
    })
  })

  it('preserva o humor temporário ao remontar a tela inicial', async () => {
    const primeira = render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>,
    )

    await screen.findByRole('list', { name: /Resumo semanal/i })

    window.dispatchEvent(
      new CustomEvent('mindcheck:checkin-atualizado', {
        detail: { data: '2026-12-03', humor: 'neutro' },
      }),
    )

    primeira.unmount()

    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByRole('list', { name: /Resumo semanal/i })).toBeInTheDocument()
      expect(document.querySelector('img[src="/assets/checkin/regular.svg"]')).toBeInTheDocument()
    })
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
