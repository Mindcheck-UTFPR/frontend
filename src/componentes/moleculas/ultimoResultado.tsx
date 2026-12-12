import { Link } from 'react-router-dom'
import type { ResumoDashboard } from '../../features/dashboard/servicoDashboard'
const etapas: Record<string, string> = { inicio: 'Início', meio: 'Meio', fim: 'Fim' }

export function UltimoResultado({ evolucao = [] }: { evolucao?: ResumoDashboard['evolucaoQuestionarios'] }) {
  return (
    <section className="dashboard-card" aria-labelledby="dashboard-result-title">
      <h2 id="dashboard-result-title">Resultados de questionários</h2>
      {evolucao.length === 0 ? <p className="dashboard-muted">Nenhum questionário concluído neste período.</p> : evolucao.map((item) => (
        <article className="dashboard-marcos" key={item.questionarioId}>
          <header><h3>{item.questionarioNome}</h3>
            {item.marcos.at(-1)?.faixaRotulo && <span className="catalogo-selo">{item.marcos.at(-1)?.faixaRotulo}</span>}
          </header>
          <ul>
            {item.marcos.map((marco) => (
              <li key={marco.etapa}><span aria-hidden="true" /><strong>{etapas[marco.etapa] ?? marco.etapa}</strong>
                <small>{marco.pontuacao} pts · <time dateTime={marco.data}>{marco.data.slice(8)}/{marco.data.slice(5,7)}</time></small></li>
            ))}
          </ul>
        </article>
      ))}
      <Link className="button button--subtle dashboard-result-link" to="/history/questionnaires">
        Ver histórico de questionários
      </Link>
    </section>
  )
}
