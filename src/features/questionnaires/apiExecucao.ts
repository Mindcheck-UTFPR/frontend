import { sessionStore } from '../auth/session'
import type { Execucao, EnvioRespostas, Pergunta, ServicoExecucao } from './servicoExecucao'

export type EscalaPontuacao = { minimo: number; maximo: number }
export type AvaliacaoApi = {
  id: number; questionarioId: number; versaoId: number; revisao: number; concluidaEm: string | null
  questionarioNome?: string; criadoEm: string
  respostas: { perguntaId: number; opcaoId: number | null; texto: string | null }[]
  versao?: { id: number; numero: string; perguntas: { id: number; texto: string; tipo: Pergunta['tipo']; obrigatoria: boolean; opcoes: { id: number; texto: string }[] }[] }
  resultado: {
    pontuacao: number
    escala?: EscalaPontuacao
    faixa: { rotulo: string; textoOrientativo: string }
    dimensoes?: { codigo: string; nome: string; pontuacao: number; escala?: EscalaPontuacao; faixa: { rotulo: string; textoOrientativo: string } }[]
  } | null
}
export type ItemCatalogo = {
  id: number; nome: string; descricao: string | null; podeResponder: boolean; disponivelEm: string | null
  rascunhoId: number | null
  versao?: { totalPerguntas?: number }
  progresso?: { respondidas: number; total: number } | null
}
const contextos = new Map<string, { revisao: number; versaoId: string; tipos: Record<string, Pergunta['tipo']> }>()
const chave = (id: string) => `${sessionStore.getSnapshot().user?.id}:${id}`
sessionStore.subscribe(() => { if (!sessionStore.getSnapshot().user) contextos.clear() })

function contexto(dados: EnvioRespostas) {
  const atual = contextos.get(chave(dados.avaliacaoId))
  if (!atual || atual.versaoId !== dados.versaoId) throw new Error('Reabra o questionário para atualizar a versão da sessão.')
  return atual
}
export const apiExecucao: ServicoExecucao = {
  async carregar(id): Promise<Execucao> {
    const { questionarios } = await sessionStore.request<{ questionarios: ItemCatalogo[] }>('/questionarios')
    const item = questionarios.find(q => String(q.id) === id)
    if (!item) throw new Error('Questionário indisponível.')
    let avaliacaoId = item.rascunhoId
    if (!avaliacaoId) {
      const aberta = await sessionStore.request<{ avaliacao: AvaliacaoApi }>(`/questionarios/${encodeURIComponent(id)}/rascunho`, { method: 'POST' })
      avaliacaoId = aberta.avaliacao.id
    }
    const { avaliacao } = await sessionStore.request<{ avaliacao: AvaliacaoApi }>(`/avaliacoes/${avaliacaoId}`)
    if (String(avaliacao.questionarioId) !== id || !avaliacao.versao || avaliacao.concluidaEm) throw new Error('Esta execução não está disponível para edição.')
    const perguntas = avaliacao.versao.perguntas.map(p => ({ ...p, id: String(p.id), limiteCaracteres: p.tipo === 'aberta' ? 2000 : undefined, opcoes: p.opcoes.map(o => ({ ...o, id: String(o.id) })) }))
    contextos.set(chave(String(avaliacao.id)), { revisao: avaliacao.revisao, versaoId: String(avaliacao.versaoId), tipos: Object.fromEntries(perguntas.map(p => [p.id, p.tipo])) })
    return { id, avaliacaoId: String(avaliacao.id), versaoId: String(avaliacao.versaoId), nome: avaliacao.questionarioNome || item.nome, perguntas, respostas: Object.fromEntries(avaliacao.respostas.map(r => [String(r.perguntaId), r.opcaoId !== null ? String(r.opcaoId) : r.texto || ''])) }
  },
  async salvarRascunho(dados) {
    const atual = contexto(dados)
    const respostas = Object.entries(dados.respostas).filter(([, valor]) => valor.trim()).map(([id, valor]) => atual.tipos[id] === 'aberta' ? { perguntaId: Number(id), texto: valor } : { perguntaId: Number(id), opcaoId: Number(valor) })
    const { avaliacao } = await sessionStore.request<{ avaliacao: AvaliacaoApi }>(`/avaliacoes/${encodeURIComponent(dados.avaliacaoId)}`, { method: 'PUT', body: JSON.stringify({ revisao: atual.revisao, respostas }) })
    atual.revisao = avaliacao.revisao
  },
  async concluir(dados) {
    const atual = contexto(dados)
    const { avaliacao } = await sessionStore.request<{ avaliacao: AvaliacaoApi }>(`/avaliacoes/${encodeURIComponent(dados.avaliacaoId)}/concluir`, { method: 'POST', body: JSON.stringify({ revisao: atual.revisao }) })
    return { resultadoId: String(avaliacao.id) }
  },
}
