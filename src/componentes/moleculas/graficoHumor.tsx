import { rotulosHumorDashboard, type HumorDashboard } from '../../features/dashboard/servicoDashboard'

const altura: Record<HumorDashboard, number> = { muito_baixo: 110, baixo: 88, neutro: 66, bom: 44, muito_bom: 22 }

export function GraficoHumor({ serie = [] }: { serie?: { data: string; humor: HumorDashboard }[] }) {
  const pontos = serie.map((item, indice) => {
    const x = serie.length === 1 ? 160 : 24 + (indice * 272) / (serie.length - 1)
    return { ...item, x, y: altura[item.humor] }
  })
  const linha = pontos.map((ponto) => `${ponto.x},${ponto.y}`).join(' ')
  return (
    <section className="dashboard-chart" aria-labelledby="dashboard-chart-title">
      <h2 id="dashboard-chart-title">Evolução do humor</h2>
      {pontos.length === 0 ? (
        <div className="dashboard-chart__empty" role="status">
          <svg viewBox="0 0 320 160" role="img" aria-label="Gráfico de humor sem registros no período">
            <title>Gráfico de humor sem dados</title>
            <line x1="24" y1="130" x2="296" y2="130" />
            <line x1="24" y1="24" x2="24" y2="130" />
          </svg>
          <p>Nenhum humor registrado neste período.</p>
        </div>
      ) : (
        <svg viewBox="0 0 320 160" role="img" aria-label="Gráfico da evolução do humor no período">
          <title>Evolução do humor</title>
          <line x1="24" y1="130" x2="296" y2="130" />
          <line x1="24" y1="24" x2="24" y2="130" />
          {pontos.length > 1 && <polyline points={linha} fill="none" stroke="currentColor" strokeWidth="2" />}
          {pontos.map((ponto) => <circle key={ponto.data} cx={ponto.x} cy={ponto.y} r="4"><title>{`${ponto.data}: ${rotulosHumorDashboard[ponto.humor]}`}</title></circle>)}
        </svg>
      )}
      <table className="dashboard-chart__alternativa">
        <caption>Alternativa textual ao gráfico de humor</caption>
        <tbody>
          {pontos.length === 0 ? (
            <tr><th scope="row">Período</th><td>Nenhum registro</td></tr>
          ) : pontos.map((ponto) => (
            <tr key={ponto.data}><th scope="row">{new Date(`${ponto.data}T12:00:00`).toLocaleDateString('pt-BR')}</th><td>{rotulosHumorDashboard[ponto.humor]}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
