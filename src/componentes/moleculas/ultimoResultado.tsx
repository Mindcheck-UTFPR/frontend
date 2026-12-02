import { Link } from 'react-router-dom'

export function UltimoResultado() {
  return (
    <section className="dashboard-card" aria-labelledby="dashboard-result-title">
      <h2 id="dashboard-result-title">Resultados de questionários</h2>
      <p className="dashboard-muted">Nenhum resultado disponível no período selecionado.</p>
      <Link className="button button--subtle dashboard-result-link" to="/history/questionnaires">
        Ver histórico de questionários
      </Link>
    </section>
  )
}
