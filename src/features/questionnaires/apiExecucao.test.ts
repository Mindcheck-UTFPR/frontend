import { beforeEach, expect, it, vi } from 'vitest'
import { apiExecucao } from './apiExecucao'
const request = vi.hoisted(() => vi.fn())
vi.mock('../auth/session', () => ({ sessionStore: { request, getSnapshot: () => ({ user: { id: 7 } }), subscribe: vi.fn() } }))
beforeEach(() => request.mockReset())
it('retoma a versão original e envia a revisão devolvida pelo servidor', async () => {
  request.mockResolvedValueOnce({ questionarios: [{ id: 3, nome: 'Teste', rascunhoId: 20 }] })
    .mockResolvedValueOnce({ avaliacao: { id: 20, questionarioId: 3, versaoId: 11, revisao: 4, concluidaEm: null, respostas: [], versao: { id: 11, numero: 'original', perguntas: [{ id: 1, texto: 'Teste sintético', tipo: 'escala', obrigatoria: true, opcoes: [{ id: 5, texto: 'Opção' }] }] } } })
  const execucao = await apiExecucao.carregar('3')
  expect(execucao.versaoId).toBe('11')
  request.mockResolvedValueOnce({ avaliacao: { revisao: 5 } })
  const dados = { avaliacaoId: '20', versaoId: '11', respostas: { '1': '5' } }
  await apiExecucao.salvarRascunho(dados)
  expect(JSON.parse(request.mock.calls[2][1].body)).toEqual({ revisao: 4, respostas: [{ perguntaId: 1, opcaoId: 5 }] })
  request.mockResolvedValueOnce({ avaliacao: { id: 20 } })
  await expect(apiExecucao.concluir(dados)).resolves.toEqual({ resultadoId: '20' })
  expect(JSON.parse(request.mock.calls[3][1].body)).toEqual({ revisao: 5 })
})
