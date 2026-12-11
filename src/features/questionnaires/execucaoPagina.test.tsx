import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ExecucaoPagina } from './execucaoPagina'
import { limparSessoesQuestionario } from './sessaoExecucao'
import type { Execucao, ServicoExecucao } from './servicoExecucao'

afterEach(() => {
  cleanup()
  limparSessoesQuestionario()
})

function Destino() {
  const local = useLocation()
  return <p>{local.pathname + local.search}</p>
}

function abrir(
  modo: 'answer' | 'review',
  respondida = false,
  perguntasExtras: Execucao['perguntas'] = [],
) {
  const dados: Execucao = {
    id: 'q1',
    avaliacaoId: 'a1',
    versaoId: 'v1',
    nome: 'Questionário sintético',
    perguntas: [
      {
        id: 'p1',
        tipo: 'escolha_unica',
        texto: 'Escolha de teste',
        obrigatoria: true,
        opcoes: [{ id: 'o1', texto: 'Alternativa de teste' }],
      },
      ...perguntasExtras,
    ],
    respostas: respondida ? { p1: 'o1' } : {},
  }
  const api = {
    carregar: vi.fn().mockResolvedValue(dados),
    salvarRascunho: vi.fn().mockResolvedValue(undefined),
    concluir: vi.fn().mockResolvedValue({ resultadoId: 'r1' }),
  } satisfies ServicoExecucao
  render(<MemoryRouter initialEntries={['/questionnaires/q1/' + modo]}>
    <Routes>
      <Route path="/questionnaires/:questionnaireId/answer" element={<ExecucaoPagina usuarioId={1} servico={api} />} />
      <Route path="/questionnaires/:questionnaireId/review" element={<ExecucaoPagina usuarioId={1} servico={api} modo="revisao" />} />
      <Route path="/questionnaires/:questionnaireId/result" element={<Destino />} />
    </Routes>
  </MemoryRouter>)
  return api
}

it('bloqueia a revisão pela última pergunta até que a resposta obrigatória seja marcada', async () => {
  const api = abrir('answer')
  fireEvent.click(await screen.findByRole('button', { name: 'Revisar' }))
  expect(await screen.findByText('Responda a esta pergunta antes de avançar.')).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('radio', { name: 'Alternativa de teste' }))
  fireEvent.click(screen.getByRole('button', { name: 'Revisar' }))
  expect(await screen.findByRole('dialog')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Concluir questionário' })).toBeEnabled()
  expect(api.concluir).not.toHaveBeenCalled()
})

it('bloqueia a conclusão quando a revisão é aberta diretamente com pendência', async () => {
  const api = abrir('review')
  expect(await screen.findByRole('button', { name: 'Concluir questionário' })).toBeDisabled()
  expect(screen.getByText('1 pergunta(s) obrigatória(s) pendente(s).')).toBeVisible()
  expect(api.concluir).not.toHaveBeenCalled()
})

it('preserva a revisão após falha e abre o resultado devolvido na segunda tentativa', async () => {
  const api = abrir('review', true)
  api.concluir.mockRejectedValueOnce(new Error('Falha sintética'))
  fireEvent.click(await screen.findByRole('button', { name: 'Concluir questionário' }))
  const dialogo = await screen.findByRole('dialog')
  expect(await within(dialogo).findByText('Não foi possível concluir. Suas respostas foram preservadas nesta sessão.')).toBeVisible()
  fireEvent.click(within(dialogo).getByRole('button', { name: 'Concluir questionário' }))
  expect(await screen.findByText('/questionnaires/q1/result?resultado=r1')).toBeVisible()
  const envio = { avaliacaoId: 'a1', versaoId: 'v1', respostas: { p1: 'o1' } }
  expect(api.concluir.mock.calls).toEqual([[envio], [envio]])
})
it('mantém a resposta marcada ao avançar e voltar', async () => {
  abrir('answer', false, [
    {
      id: 'p2',
      tipo: 'escolha_unica',
      texto: 'Segunda pergunta',
      obrigatoria: true,
      opcoes: [{ id: 'o2', texto: 'Segunda alternativa' }],
    },
  ])

  fireEvent.click(await screen.findByRole('radio', { name: 'Alternativa de teste' }))
  fireEvent.click(screen.getByRole('button', { name: 'Avançar' }))
  expect(await screen.findByText('Segunda pergunta')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Voltar', exact: true }))
  expect(await screen.findByRole('radio', { name: 'Alternativa de teste' })).toBeChecked()
})
