import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { sessionStore } from '../../features/auth/session'
import { InstrucoesQuestionario } from './instrucoesQuestionario'
import { ListaQuestionarios } from './listaQuestionarios'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('abre as instruções antes de iniciar e sinaliza o questionário indisponível', async () => {
  const request = vi.spyOn(sessionStore, 'request')
    .mockResolvedValueOnce({
      questionarios: [
        { id: 1, nome: 'Questionário disponível', podeResponder: true, rascunhoId: null },
        { id: 2, nome: 'Questionário em espera', podeResponder: false, rascunhoId: null },
      ],
    })
    .mockResolvedValueOnce({
      questionario: {
        nome: 'Questionário disponível',
        descricao: 'Instruções de teste',
        podeResponder: true,
        rascunho: null,
        versao: { perguntas: [{}] },
      },
    })

  render(
    <MemoryRouter initialEntries={['/questionnaires']}>
      <Routes>
        <Route path="/questionnaires" element={<ListaQuestionarios />} />
        <Route
          path="/questionnaires/:questionnaireId/instructions"
          element={<InstrucoesQuestionario />}
        />
        <Route path="/questionnaires/1/answer" element={<p>Execução do questionário 1</p>} />
      </Routes>
    </MemoryRouter>,
  )

  const instrucoes = await screen.findByRole('link', { name: 'Ver instruções' })
  expect(screen.getByText('Questionário em espera')).toBeInTheDocument()
  expect(screen.getByText(/Nova resposta disponível/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Começar ou continuar' })).not.toBeInTheDocument()

  fireEvent.click(instrucoes)
  expect(await screen.findByText('Instruções de teste')).toBeInTheDocument()
  expect(request).toHaveBeenLastCalledWith('/questionarios/1')

  fireEvent.click(screen.getByRole('link', { name: 'Começar ou continuar' }))
  expect(await screen.findByText('Execução do questionário 1')).toBeInTheDocument()
})