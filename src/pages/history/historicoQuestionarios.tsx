import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { CabecalhoHistorico } from '../../features/history/cabecalhoHistorico'
type Item = { id: number; questionarioNome: string; versao: string; concluidaEm: string; resultado: { pontuacao: number; faixa: { rotulo: string } } }
export function HistoricoQuestionarios() {
  const [pagina, setPagina] = useState(1)
  const { dados, erro, tentarNovamente } = useConsulta<{ avaliacoes: Item[]; temProxima: boolean }>(`/avaliacoes?pagina=${pagina}&limite=20`)
  return <section className="history-page">
    <CabecalhoHistorico />
    <h2 className="history-overline">Questionários concluídos</h2>
    {erro ? <EstadoErro mensagem={erro} tentarNovamente={tentarNovamente} /> : !dados ? <>
      <p role="status" className="catalogo-status"><span className="question-spinner" aria-hidden="true" />Carregando seus registros…</p>
      <div className="catalogo-cartao catalogo-esqueleto history-skeleton" aria-hidden="true"><span /><span /><span /></div>
    </> : !dados.avaliacoes.length ? <div className="catalogo-cartao catalogo-vazio"><span className="catalogo-icone history-empty-icon"><span className="mobile-navigation__icon mobile-navigation__icon--questionarios" aria-hidden="true" /></span><h3>Você ainda não concluiu nenhum questionário!</h3><p>Você pode consultar o histórico de questionários realizados aqui.</p><Link className="button button--subtle history-empty-link" to="/questionnaires">Ver questionários</Link></div>
    : dados.avaliacoes.map(item => <article className="home-card" key={item.id}><h3>{item.questionarioNome}</h3><p>{new Date(item.concluidaEm).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })} • Versão {item.versao}</p><p>{item.resultado.faixa.rotulo} • {item.resultado.pontuacao} pontos</p><Link className="button button--subtle" to={`/history/questionnaires/${item.id}`}>Ver detalhes</Link></article>)}
    {(pagina > 1 || dados?.temProxima) && <nav aria-label="Páginas de avaliações" className="history-pagination"><button className="button" disabled={pagina === 1 || !dados} onClick={() => setPagina(p => p - 1)}>Anterior</button><span>Página {pagina}</span><button className="button" disabled={!dados?.temProxima} onClick={() => setPagina(p => p + 1)}>Próxima</button></nav>}
  </section>
}
