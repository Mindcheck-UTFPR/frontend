import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DetalheQuestionario } from '../../pages/history/detalheQuestionario'
import { ResultadoQuestionario } from '../../pages/questionnaires/resultadoQuestionario'
import { sessionStore } from '../auth/session'

vi.mock('../auth/session', () => ({ sessionStore: { request: vi.fn(), requestPdf: vi.fn() } }))

const avaliacao = {
  id: 22,
  questionarioId: 3,
  versaoId: 11,
  questionarioNome: 'Questionário de teste',
  concluidaEm: '2026-11-22T16:00:00.000Z',
  resultado: { pontuacao: 4, faixa: { rotulo: 'Faixa de teste', textoOrientativo: 'Texto orientativo.' } },
}
function abrir(rota: string) {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/questionnaires/:questionnaireId/result" element={<ResultadoQuestionario />} />
        <Route path="/history/questionnaires/:questionnaireId" element={<DetalheQuestionario />} />
      </Routes>
    </MemoryRouter>,
  )
}
beforeEach(() => vi.resetAllMocks())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it.each([
  ['/questionnaires/3/result?resultado=22', '/avaliacoes/22', { avaliacao }],
  ['/questionnaires/3/result', '/questionarios/3/resultado', { resultado: avaliacao }],
  ['/history/questionnaires/22', '/avaliacoes/22', { avaliacao }],
])('oferece PDF da avaliação concluída em %s', async (rota, caminho, dados) => {
  vi.mocked(sessionStore.request).mockResolvedValueOnce(dados)
  abrir(rota)
  expect(await screen.findByRole('button', { name: 'Baixar relatório em PDF' })).toBeEnabled()
  expect(sessionStore.request).toHaveBeenCalledWith(caminho)
  expect(sessionStore.requestPdf).not.toHaveBeenCalled()
})

it('não oferece PDF de rascunho', async () => {
  vi.mocked(sessionStore.request).mockResolvedValueOnce({ avaliacao: { ...avaliacao, resultado: null, concluidaEm: null } })
  abrir('/history/questionnaires/22')
  await screen.findByText('Em andamento')
  expect(screen.queryByRole('button', { name: /Baixar relatório/ })).not.toBeInTheDocument()
})

it('permite nova tentativa após erro, bloqueia clique repetido e baixа o arquivo', async () => {
  vi.mocked(sessionStore.request).mockResolvedValueOnce({ avaliacao })
  let concluir!: (pdf: Blob) => void
  vi.mocked(sessionStore.requestPdf).mockRejectedValueOnce(new Error('Não foi possível baixar agora.'))
    .mockReturnValueOnce(new Promise<Blob>((resolve) => { concluir = resolve }))
  const pdf = new Blob(['%PDF-1.4'], { type: 'application/pdf' })
  const objectUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:relatorio')
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    expect(this.download).toBe('mindcheck-relatorio.pdf')
    expect(this.getAttribute('href')).toBe('blob:relatorio')
  })

  abrir('/history/questionnaires/22')
  const botao = await screen.findByRole('button', { name: 'Baixar relatório em PDF' })
  fireEvent.click(botao)
  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível baixar agora.')
  fireEvent.click(botao)
  expect(screen.getByRole('button', { name: 'Preparando PDF…' })).toBeDisabled()
  fireEvent.click(botao)
  expect(sessionStore.requestPdf).toHaveBeenCalledTimes(2)
  expect(sessionStore.requestPdf).toHaveBeenLastCalledWith('/avaliacoes/22/relatorio.pdf')
  concluir(pdf)
  await waitFor(() => expect(click).toHaveBeenCalledTimes(1))
  expect(objectUrl).toHaveBeenCalledWith(pdf)
  expect(await screen.findByText('Download do relatório iniciado.')).toBeInTheDocument()
  expect(botao).toBeEnabled()
})
