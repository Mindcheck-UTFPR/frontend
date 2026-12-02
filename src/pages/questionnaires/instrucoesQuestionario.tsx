import { Link, useParams } from 'react-router-dom'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
type Detalhe = { questionario: { nome: string; descricao: string | null; podeResponder: boolean; rascunho: unknown; versao: { perguntas: unknown[] } } }
export function InstrucoesQuestionario() {
  const { questionnaireId = '' } = useParams()
  const { dados, erro } = useConsulta<Detalhe>(`/questionarios/${encodeURIComponent(questionnaireId)}`)
  return <section className="question-page"><Link to="/questionnaires">← Voltar aos questionários</Link><h1>{dados?.questionario.nome || 'Instruções do questionário'}</h1>
    {erro ? <EstadoErro mensagem={erro}/> : !dados ? <p role="status">Carregando instruções…</p> : <><p>{dados.questionario.descricao}</p><p>Leia cada pergunta e escolha a alternativa que corresponde à sua experiência. Você pode salvar e continuar depois. Revise as respostas antes de concluir.</p><p>Este instrumento é para acompanhamento pessoal e não fornece diagnóstico.</p><p>{dados.questionario.versao.perguntas.length} pergunta(s) na versão publicada.</p>{dados.questionario.podeResponder || dados.questionario.rascunho ? <Link className="button" to={`/questionnaires/${questionnaireId}/answer`}>Começar ou continuar</Link> : <p>Aguarde o prazo de reaplicação para responder novamente.</p>}</>}
  </section>
}
