import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { EstadoVazio } from '../../componentes/moleculas/estadoVazio'
type Item = { id: number; questionarioNome: string; versao: string; concluidaEm: string; resultado: { pontuacao: number; faixa: { rotulo: string } } }
export function HistoricoQuestionarios() {
  const [pagina, setPagina] = useState(1)
  const { dados, erro } = useConsulta<{ avaliacoes: Item[]; temProxima: boolean }>(`/avaliacoes?pagina=${pagina}&limite=20`)
  return <section className="history-page"><h1>Histórico de questionários</h1><Link to="/history/check-ins">Ver check-ins</Link>
    {erro ? <EstadoErro mensagem={erro}/> : !dados ? <p role="status">Carregando histórico…</p> : !dados.avaliacoes.length ? <EstadoVazio titulo="Nenhuma avaliação concluída"/> : dados.avaliacoes.map(item => <article className="home-card" key={item.id}><h2>{item.questionarioNome}</h2><p>{new Date(item.concluidaEm).toLocaleDateString('pt-BR')} • Versão {item.versao}</p><p>{item.resultado.faixa.rotulo} • {item.resultado.pontuacao} pontos</p><Link className="button button--subtle" to={`/history/questionnaires/${item.id}`}>Ver detalhes</Link></article>)}
    <nav aria-label="Páginas de avaliações" className="history-pagination"><button className="button" disabled={pagina === 1 || !dados} onClick={() => setPagina(p => p - 1)}>Anterior</button><span>Página {pagina}</span><button className="button" disabled={!dados?.temProxima} onClick={() => setPagina(p => p + 1)}>Próxima</button></nav>
  </section>
}
