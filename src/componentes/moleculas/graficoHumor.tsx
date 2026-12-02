export function GraficoHumor() {
  return (
    <section className="dashboard-chart" aria-labelledby="dashboard-chart-title">
      <h2 id="dashboard-chart-title">Evolução do humor</h2>
      <div className="dashboard-chart__empty" role="status">
        <svg
          viewBox="0 0 320 160"
          role="img"
          aria-label="Gráfico de humor indisponível por falta de dados"
        >
          <title>Gráfico de humor sem dados</title>
          <line x1="24" y1="130" x2="296" y2="130" />
          <line x1="24" y1="24" x2="24" y2="130" />
          <circle cx="160" cy="78" r="24" />
        </svg>
        <p>Nenhum dado de humor disponível para o período.</p>
      </div>
      <table className="dashboard-chart__alternativa">
        <caption>Alternativa textual ao gráfico de humor</caption>
        <tbody>
          <tr>
            <th scope="row">Período</th>
            <td>Sem dados registrados</td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}
