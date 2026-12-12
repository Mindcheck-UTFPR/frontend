import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { EditorQuestionarioAdmin } from './editorQuestionarioAdmin'
import type { QuestionarioAdmin, ServicoQuestionarioAdmin } from '../../../features/admin/servicoQuestionarioAdmin'

const base: QuestionarioAdmin = {
  id: 3,
  nome: 'Instrumento',
  descricao: null,
  ordem: 1,
  ativo: true,
  versoes: [{ id: 9, versao: '1.0', ativa: false, publicadaEm: null, periodoReaplicacaoDias: 14, perguntas: [], faixas: [] }],
}

function abrir(servico: ServicoQuestionarioAdmin, rota = '/dashboard/admin/questionarios/novo') {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/dashboard/admin/questionarios/novo" element={<EditorQuestionarioAdmin servico={servico} />} />
        <Route path="/dashboard/admin/questionarios/:questionarioId" element={<EditorQuestionarioAdmin servico={servico} />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(cleanup)

it('cria o rascunho', async () => {
  const servico: ServicoQuestionarioAdmin = {
    criar: vi.fn().mockResolvedValue({ questionario: base }),
    detalhar: vi.fn().mockResolvedValue({ questionario: base }),
    salvar: vi.fn(),
    publicar: vi.fn(),
    novaVersao: vi.fn(),
  }
  abrir(servico)
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Instrumento' } })
  fireEvent.click(screen.getByRole('button', { name: 'Criar rascunho' }))
  expect(servico.criar).toHaveBeenCalledWith({ nome: 'Instrumento', descricao: null, ordem: 1, versao: '1.0', periodoReaplicacaoDias: 14 })
  expect(await screen.findByRole('heading', { name: 'Instrumento' })).toBeInTheDocument()
})

it('salva o rascunho e não oferece exclusão', async () => {
  const servico: ServicoQuestionarioAdmin = {
    criar: vi.fn(),
    detalhar: vi.fn().mockResolvedValue({ questionario: base }),
    salvar: vi.fn().mockResolvedValue({ questionario: base }),
    publicar: vi.fn(),
    novaVersao: vi.fn(),
  }
  abrir(servico, '/dashboard/admin/questionarios/3')
  expect(await screen.findByRole('button', { name: 'Salvar rascunho' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Excluir|Apagar/ })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar pergunta' }))
  fireEvent.change(screen.getByLabelText('Enunciado'), { target: { value: 'Como tem se sentido?' } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar rascunho' }))
  expect(servico.salvar).toHaveBeenCalledWith('3', '9', expect.objectContaining({
    perguntas: [expect.objectContaining({ texto: 'Como tem se sentido?', ordem: 1, tipo: 'escala' })],
  }))
})

it('só permite publicar depois de salvar as alterações do rascunho', async () => {
  const dimensoes = [{ codigo: 'rotina', nome: 'Rotina', ordem: 1, faixas: [
    { minimo: 0, maximo: 1, codigo: 'exemplo', rotulo: 'Exemplo', textoOrientativo: 'Faixa de teste.' },
  ] }]
  const perguntas = [{
    id: 11, texto: 'Texto anterior', tipo: 'escala' as const, ordem: 1, obrigatoria: true, dimensaoCodigo: 'rotina',
    opcoes: [{ id: 21, texto: 'Nunca', ordem: 1, valorNumerico: 0 }, { id: 22, texto: 'Sempre', ordem: 2, valorNumerico: 1 }],
  }]
  const versao = { ...base.versoes[0], dimensoes, perguntas }
  const anterior = { ...base, versoes: [versao] }
  const atual = { ...base, versoes: [{ ...versao, perguntas: [{ ...perguntas[0], texto: 'Texto atualizado' }] }] }
  const publicada = {
    ...atual, versoes: [{ ...atual.versoes[0], ativa: true, publicadaEm: '2026-12-01T00:00:00.000Z' }],
  }
  const servico: ServicoQuestionarioAdmin = {
    criar: vi.fn(),
    detalhar: vi.fn().mockResolvedValue({ questionario: anterior }),
    salvar: vi.fn().mockResolvedValue({ questionario: atual }),
    publicar: vi.fn().mockResolvedValue({ questionario: publicada }),
    novaVersao: vi.fn(),
  }

  abrir(servico, '/dashboard/admin/questionarios/3')
  const enunciado = await screen.findByLabelText('Enunciado')
  const publicar = screen.getByRole('button', { name: 'Publicar' })
  expect(publicar).toBeEnabled()
  fireEvent.change(enunciado, { target: { value: 'Texto atualizado' } })
  expect(publicar).toBeDisabled()
  expect(screen.getByText('Salve as alterações do rascunho antes de publicar.')).toBeInTheDocument()
  fireEvent.click(publicar)
  expect(servico.publicar).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Salvar rascunho' }))
  expect(servico.salvar).toHaveBeenCalledExactlyOnceWith('3', '9', expect.objectContaining({
    dimensoes,
    perguntas: [expect.objectContaining({ texto: 'Texto atualizado', dimensaoCodigo: 'rotina' })],
  }))
  expect(await screen.findByText('Rascunho salvo.')).toBeInTheDocument()
  expect(publicar).toBeEnabled()
  fireEvent.click(publicar)
  expect(servico.publicar).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar publicação' }))
  expect(servico.publicar).toHaveBeenCalledExactlyOnceWith('3', '9')
  expect(await screen.findByText('Versão publicada.')).toBeInTheDocument()
})

it('recusa editar versão publicada e cria outra', async () => {
  const publicada: QuestionarioAdmin = {
    ...base,
    versoes: [{ ...base.versoes[0], ativa: true, publicadaEm: '2026-12-01T00:00:00.000Z' }],
  }
  const nova: QuestionarioAdmin = {
    ...publicada,
    versoes: [...publicada.versoes, { ...base.versoes[0], id: 10, versao: '2.0', ativa: false, publicadaEm: null }],
  }
  const servico: ServicoQuestionarioAdmin = {
    criar: vi.fn(),
    detalhar: vi.fn().mockResolvedValue({ questionario: publicada }),
    salvar: vi.fn(),
    publicar: vi.fn(),
    novaVersao: vi.fn().mockResolvedValue({ questionario: nova }),
  }
  abrir(servico, '/dashboard/admin/questionarios/3')
  expect(await screen.findByText('Versão publicada não pode ser alterada. Crie uma nova versão.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Salvar rascunho' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Número da nova versão'), { target: { value: '2.0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Criar nova versão' }))
  expect(servico.novaVersao).toHaveBeenCalledWith('3', '2.0')
  expect(await screen.findByRole('button', { name: 'Salvar rascunho' })).toBeInTheDocument()
})
