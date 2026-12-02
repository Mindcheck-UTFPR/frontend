import { Link } from 'react-router-dom'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { EstadoVazio } from '../../componentes/moleculas/estadoVazio'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { ItemCatalogo } from '../../features/questionnaires/apiExecucao'
export function ListaQuestionarios() {
  const { dados, erro } = useConsulta<{ questionarios: ItemCatalogo[] }>('/questionarios')
  return <section className="history-page"><h1>Questionários</h1><p>Escolha um questionário publicado ou continue suas respostas.</p>
    {erro ? <EstadoErro mensagem={erro}/> : !dados ? <p role="status">Carregando questionários…</p> : !dados.questionarios.length ? <EstadoVazio titulo="Nenhum questionário publicado" mensagem="Os instrumentos aprovados aparecerão aqui quando forem publicados."/> : dados.questionarios.map(item => <article className="home-card" key={item.id}>
      <h2>{item.nome}</h2><p>{item.descricao}</p>
      {item.podeResponder || item.rascunhoId ? <Link className="button" to={`/questionnaires/${item.id}/instructions`}>{item.rascunhoId ? 'Continuar questionário' : 'Ver instruções'}</Link> : <p>Nova resposta disponível em {item.disponivelEm ? new Date(item.disponivelEm).toLocaleDateString('pt-BR') : 'data ainda não informada'}.</p>}
    </article>)}<p className="home-disclaimer">Acompanhamento pessoal. Não substitui avaliação profissional.</p></section>
}
