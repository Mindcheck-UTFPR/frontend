import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Botao } from '../../componentes/atomos/botao'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { Dialogo, FecharDialogo } from '../../componentes/organismos/dialogo'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { AvaliacaoApi } from '../../features/questionnaires/apiExecucao'

type Detalhe = { questionario: {
  nome: string; descricao: string | null; podeResponder: boolean
  rascunho: AvaliacaoApi | null
  versao: { id: number; perguntas: { id: number }[] }
} }

const instrucoesNovas = [
  'Leia cada pergunta e selecione sua resposta.',
  'Acompanhe o progresso e use Avançar e Voltar para navegar.',
  'Suas respostas são salvas automaticamente. Você pode pausar e retomar pela lista.',
  'Ao finalizar, revise suas respostas, conclua e veja o resultado.',
  'Os resultados não possuem caráter diagnóstico.',
]

export function InstrucoesQuestionario() {
  const { questionnaireId = '' } = useParams()
  const navegar = useNavigate()
  const { state } = useLocation()
  const { dados, erro, tentarNovamente } = useConsulta<Detalhe>(`/questionarios/${encodeURIComponent(questionnaireId)}`)
  const detalhe = dados?.questionario
  const rascunho = detalhe?.rascunho
  const perguntas = rascunho?.versao?.perguntas ?? (detalhe && (!rascunho || rascunho.versaoId === detalhe.versao.id) ? detalhe.versao.perguntas : null)
  const respondidas = new Set(rascunho?.respostas.filter(resposta => resposta.opcaoId != null || resposta.texto?.trim()).map(resposta => resposta.perguntaId))
  const proxima = perguntas?.findIndex(pergunta => !respondidas.has(pergunta.id)) ?? -1
  const instrucoes = rascunho ? [
    'Continue de onde parou: suas respostas estão salvas.',
    'Use Avançar ou Voltar para navegar entre as perguntas.',
    'Suas respostas continuam sendo salvas automaticamente.',
    'Ao finalizar, revise, conclua e veja o resultado.',
  ] : instrucoesNovas

  function fechar() {
    if (state?.doCatalogo) navegar(-1)
    else navegar('/questionnaires', { replace: true })
  }

  return <Dialogo aberto aoMudar={aberto => { if (!aberto) fechar() }} titulo={detalhe?.nome ?? 'Instruções do questionário'} className="question-dialog question-dialog--instrucoes" overlayClassName="question-dialog-overlay">
    {erro ? <EstadoErro mensagem={erro} tentarNovamente={tentarNovamente} /> : !detalhe ? <p role="status" className="catalogo-status"><span className="question-spinner" aria-hidden="true" />Carregando instruções…</p> : <>
      {perguntas && <span className="catalogo-selo catalogo-selo--azul">{perguntas.length} {perguntas.length === 1 ? 'pergunta' : 'perguntas'}</span>}
      {rascunho ? <section className="question-resume">
        <header><h3>Progresso salvo</h3>{perguntas && <strong>{respondidas.size}/{perguntas.length}</strong>}</header>
        {perguntas && <>
          <p>{respondidas.size} respondidas • {perguntas.length - respondidas.size} pendentes</p>
          <ol className="question-resume__mapa">{perguntas.map((pergunta, indice) => <li key={pergunta.id} className={respondidas.has(pergunta.id) ? 'respondida' : indice === proxima ? 'atual' : ''} aria-label={`Pergunta ${indice + 1}, ${respondidas.has(pergunta.id) ? 'respondida' : 'pendente'}`}>{indice + 1}</li>)}</ol>
        </>}
      </section> : detalhe.descricao && <section className="question-instructions__sobre"><h3>Sobre o questionário</h3><p>{detalhe.descricao}</p></section>}
      <section className="question-instructions">
        <h3>Instruções</h3>
        <ol>{instrucoes.map((instrucao, indice) => <li key={instrucao}><span aria-hidden="true">{indice + 1}</span>{instrucao}</li>)}</ol>
      </section>
      {detalhe.podeResponder || rascunho ? <Link className="button" to={`/questionnaires/${questionnaireId}/answer`} replace>{rascunho ? 'Retomar' : 'Iniciar questionário'}</Link>
        : <p>Aguarde o prazo para responder de novo.</p>}
    </>}
    <FecharDialogo><Botao className="question-text-button">Cancelar</Botao></FecharDialogo>
  </Dialogo>
}
