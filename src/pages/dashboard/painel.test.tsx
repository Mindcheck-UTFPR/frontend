import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Painel } from './painel'

beforeEach(() => {
  vi.stubGlobal('navigator', { onLine: true })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Dashboard MIND-69', () => {
  it('renderiza o título, período e as seções sem dados fictícios', () => {
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByText('Sem dados no período')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Evolução do humor' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Fatores mais registrados' })).toBeInTheDocument()
  })

  it('fornece alternativa textual ao gráfico', () => {
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    expect(screen.getByRole('img', { name: 'Gráfico de humor indisponível por falta de dados' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Alternativa textual ao gráfico de humor' })).toBeInTheDocument()
  })

  it('renderiza categorias neutras de fatores sem dados', () => {
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    const tabela = screen.getByRole('table', {
      name: 'Alternativa textual dos fatores mais registrados',
    })

    expect(within(tabela).getByText('Sono')).toBeInTheDocument()
    expect(within(tabela).getByText('Estudo')).toBeInTheDocument()
    expect(within(tabela).getByText('Atividade física')).toBeInTheDocument()
    expect(within(tabela).getByText('Humor')).toBeInTheDocument()
  })

  it('oferece link real ao histórico de questionários sem criar resultado fictício', () => {
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Ver histórico de questionários' })).toHaveAttribute(
      'href',
      '/history/questionnaires',
    )
  })

  it('distingue período selecionado de período aplicado', () => {
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }))
    expect(screen.getByText(/Período aplicado:/)).toBeInTheDocument()
  })

  it('fornece alternativa textual dos fatores', () => {
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    const tabela = screen.getByRole('table', {
      name: 'Alternativa textual dos fatores mais registrados',
    })

    expect(within(tabela).getByText('Sono')).toBeInTheDocument()
    expect(within(tabela).getByText('Estudo')).toBeInTheDocument()
    expect(within(tabela).getByText('Atividade física')).toBeInTheDocument()
    expect(within(tabela).getByText('Humor')).toBeInTheDocument()
  })

  it('mostra estado offline quando navigator.onLine é false', () => {
    vi.stubGlobal('navigator', { onLine: false })

    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Você está offline' })).toBeInTheDocument()
  })
})
