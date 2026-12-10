import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { AvaliacaoApi } from '../../features/questionnaires/apiExecucao'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { BaixarRelatorioResultado } from '../../features/questionnaires/baixarRelatorioResultado'

export function ResultadoQuestionario() {
  const { questionnaireId = '' } = useParams()
  const [params] = useSearchParams()
  const id = params.get('resultado')
  const caminho = id ? `/avaliacoes/${encodeURIComponent(id)}` : `/questionarios/${encodeURIComponent(questionnaireId)}/resultado`
  const { dados, erro } = useConsulta<{ avaliacao?: AvaliacaoApi; resultado?: AvaliacaoApi }>(caminho)
  const avaliacao = dados?.avaliacao || dados?.resultado
  const valido = avaliacao && String(avaliacao.questionarioId) === questionnaireId
  const resultado = valido ? avaliacao.resultado : null
  return <section className="question-page"><Link to="/questionnaires">← Voltar aos questionários</Link><h1>Resultado do questionário</h1>
    {erro ? <EstadoErro mensagem={erro}/> : !dados ? <p role="status">Carregando resultado…</p> : resultado && avaliacao ? <article className="home-card"><h2>{resultado.faixa.rotulo}</h2><p>Pontuação: {resultado.pontuacao}</p><p>{resultado.faixa.textoOrientativo}</p><p>Versão respondida: {avaliacao.versaoId}</p>{avaliacao.concluidaEm && avaliacao.id > 0 && <BaixarRelatorioResultado key={avaliacao.id} avaliacaoId={avaliacao.id} />}</article> : <p>Não há resultado concluído para esta avaliação.</p>}
    <p>Este resultado é orientativo e não é um diagnóstico.</p><Link className="button button--subtle" to="/history/questionnaires">Ver histórico de avaliações</Link>
  </section>
}
