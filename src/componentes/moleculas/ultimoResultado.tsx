import { Link } from 'react-router-dom'
import type { ResumoDashboard } from '../../features/dashboard/servicoDashboard'

export function UltimoResultado({ evolucao = [] }: { evolucao?: ResumoDashboard['evolucaoQuestionarios'] }) {
  return (
    <section className="dashboard-card" aria-labelledby="dashboard-result-title">
      <h2 id="dashboard-result-title">Resultados de questionários</h2>
      {evolucao.length === 0 ? <p className="dashboard-muted">Nenhum questionário concluído neste período.</p> : evolucao.map((item) => (
        <article key={item.questionarioId}>
          <h3>{item.questionarioNome}</h3>
          <ul>
            {item.marcos.map((marco) => (
              <li key={`${item.questionarioId}-${marco.etapa}`}>{marco.faixaRotulo}: {marco.pontuacao} pontos em {new Date(`${marco.data}T12:00:00`).toLocaleDateString('pt-BR')}</li>
            ))}
          </ul>
        </article>
      ))}
      <p>Estes números são orientativos e não representam um diagnóstico.</p>
      <Link className="button button--subtle dashboard-result-link" to="/history/questionnaires">
        Ver histórico de questionários
      </Link>
    </section>
  )
}
