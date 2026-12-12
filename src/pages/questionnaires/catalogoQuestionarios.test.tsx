import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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
        <Route path="/questionnaires" element={<ListaQuestionarios />}>
          <Route path=":questionnaireId/instructions" element={<InstrucoesQuestionario />} />
        </Route>
        <Route path="/questionnaires/1/answer" element={<p>Execução do questionário 1</p>} />
      </Routes>
    </MemoryRouter>,
  )

  const disponivel = await screen.findByRole('heading', { name: 'Questionário disponível' })
  const instrucoes = within(disponivel.closest('article')!).getByRole('link', { name: 'Detalhes' })
  expect(screen.getByRole('heading', { name: 'Questionário em espera' })).toBeInTheDocument()
  expect(screen.getByText('Aguarde o prazo para responder de novo')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Iniciar questionário' })).not.toBeInTheDocument()

  fireEvent.click(instrucoes)
  const dialogo = await screen.findByRole('dialog', { name: 'Questionário disponível' })
  expect(within(dialogo).getByText('Instruções de teste')).toBeInTheDocument()
  expect(request).toHaveBeenLastCalledWith('/questionarios/1')

  fireEvent.click(within(dialogo).getByRole('link', { name: 'Iniciar questionário' }))
  expect(await screen.findByText('Execução do questionário 1')).toBeInTheDocument()
})
