import { sessionStore } from '../auth/session'

export type TipoPergunta = 'escala' | 'polar' | 'escolha_unica' | 'aberta'
export type OpcaoEdicao = { texto: string; valorNumerico: number; ordem: number }
export type PerguntaEdicao = { texto: string; tipo: TipoPergunta; ordem: number; obrigatoria: boolean; dimensaoCodigo?: string | null; opcoes: OpcaoEdicao[] }
export type FaixaEdicao = { minimo: number; maximo: number; codigo: string; rotulo: string; textoOrientativo: string }
export type DimensaoEdicao = { codigo: string; nome: string; ordem: number; faixas: FaixaEdicao[] }
export type RascunhoEdicao = { perguntas: PerguntaEdicao[]; faixas: FaixaEdicao[]; dimensoes?: DimensaoEdicao[] }
export type VersaoAdmin = {
  id: number
  versao: string
  ativa: boolean
  publicadaEm: string | null
  periodoReaplicacaoDias: number
  perguntas: (PerguntaEdicao & { id: number; opcoes: (OpcaoEdicao & { id: number })[] })[]
  faixas: (FaixaEdicao & { id: number })[]
  dimensoes?: DimensaoEdicao[]
}
export type QuestionarioAdmin = {
  id: number
  nome: string
  descricao: string | null
  ordem: number
  ativo: boolean
  versoes: VersaoAdmin[]
}
export type NovoQuestionario = {
  nome: string
  descricao: string | null
  ordem: number
  versao: string
  periodoReaplicacaoDias: number
}
export interface ServicoQuestionarioAdmin {
  criar(dados: NovoQuestionario): Promise<{ questionario: QuestionarioAdmin }>
  detalhar(id: string): Promise<{ questionario: QuestionarioAdmin }>
  salvar(questionarioId: string, versaoId: string, corpo: RascunhoEdicao): Promise<{ questionario: QuestionarioAdmin }>
  publicar(questionarioId: string, versaoId: string): Promise<{ questionario: QuestionarioAdmin }>
  novaVersao(questionarioId: string, versao: string): Promise<{ questionario: QuestionarioAdmin }>
}

function enviar<T>(caminho: string, method: string, corpo?: unknown) {
  return sessionStore.request<T>(caminho, { method, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }) })
}

export const servicoQuestionarioAdmin: ServicoQuestionarioAdmin = {
  criar: (dados) => enviar('/admin/questionarios', 'POST', dados),
  detalhar: (id) => enviar(`/admin/questionarios/${encodeURIComponent(id)}`, 'GET'),
  salvar: (questionarioId, versaoId, corpo) => enviar(`/admin/questionarios/${encodeURIComponent(questionarioId)}/versoes/${encodeURIComponent(versaoId)}`, 'PUT', corpo),
  publicar: (questionarioId, versaoId) => enviar(`/admin/questionarios/${encodeURIComponent(questionarioId)}/versoes/${encodeURIComponent(versaoId)}/publicar`, 'POST'),
  novaVersao: (questionarioId, versao) => enviar(`/admin/questionarios/${encodeURIComponent(questionarioId)}/versoes`, 'POST', { versao }),
}

export function semIdentificadores(versao: VersaoAdmin): RascunhoEdicao {
  return {
    ...(versao.dimensoes?.length ? { dimensoes: versao.dimensoes } : {}),
    perguntas: versao.perguntas.map((pergunta) => ({
      texto: pergunta.texto,
      tipo: pergunta.tipo,
      ordem: pergunta.ordem,
      obrigatoria: pergunta.obrigatoria,
      ...(pergunta.dimensaoCodigo ? { dimensaoCodigo: pergunta.dimensaoCodigo } : {}),
      opcoes: pergunta.tipo === 'aberta' ? [] : pergunta.opcoes.map((opcao) => ({ texto: opcao.texto, valorNumerico: opcao.valorNumerico, ordem: opcao.ordem })),
    })),
    faixas: versao.faixas.map((faixa) => ({ minimo: faixa.minimo, maximo: faixa.maximo, codigo: faixa.codigo, rotulo: faixa.rotulo, textoOrientativo: faixa.textoOrientativo })),
  }
}
