import { Link, useParams } from 'react-router-dom'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { AvaliacaoApi } from '../../features/questionnaires/apiExecucao'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { BaixarRelatorioResultado } from '../../features/questionnaires/baixarRelatorioResultado'
export function DetalheQuestionario() {
  const { questionnaireId = '' } = useParams()
  const { dados, erro } = useConsulta<{ avaliacao: AvaliacaoApi }>(`/avaliacoes/${encodeURIComponent(questionnaireId)}`)
  const item = dados?.avaliacao
  return <section className="question-page"><Link to="/history/questionnaires">← Voltar ao histórico</Link><h1>Detalhe da avaliação</h1>
    {erro ? <EstadoErro mensagem={erro}/> : !item ? <p role="status">Carregando avaliação…</p> : <><h2>{item.questionarioNome}</h2><p>Versão respondida: {item.versao?.numero || item.versaoId}</p><p>{item.concluidaEm ? new Date(item.concluidaEm).toLocaleDateString('pt-BR') : 'Em andamento'}</p>{item.resultado && <article className="home-card"><h2>{item.resultado.faixa.rotulo}</h2><p>Pontuação: {item.resultado.pontuacao}</p><p>{item.resultado.faixa.textoOrientativo}</p>{item.concluidaEm && item.id > 0 && <BaixarRelatorioResultado key={item.id} avaliacaoId={item.id} />}</article>}</>}
    <p>Acompanhamento pessoal. Não é diagnóstico.</p>
  </section>
}
