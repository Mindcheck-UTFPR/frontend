import type { FatorDashboard } from '../../features/dashboard/fixtureDashboard'

export function ListaFatores({ fatores }: { fatores: FatorDashboard[] }) {
  return (
    <section className="dashboard-card" aria-labelledby="dashboard-factors-title">
      <h2 id="dashboard-factors-title">Fatores mais registrados</h2>

      {fatores.length === 0 ? (
        <p className="dashboard-muted">Nenhum fator registrado no período selecionado.</p>
      ) : (
        <>
          <ul className="dashboard-factors" aria-label="Barras dos fatores registrados">
            {fatores.map((fator) => (
              <li key={fator.nome}>
                <span>{fator.nome}</span>
                <span className="dashboard-factors__track" aria-hidden="true">
                  <span
                    className="dashboard-factors__bar"
                    style={{ width: fator.percentual === null ? '0%' : `${Math.max(0, Math.min(100, fator.percentual))}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>

          <table className="dashboard-factors__alternativa">
            <caption>Alternativa textual dos fatores mais registrados</caption>
            <tbody>
              {fatores.map((fator) => (
                <tr key={fator.nome}>
                  <th scope="row">{fator.nome}</th>
                  <td>{fator.texto ?? (fator.percentual === null ? 'Sem dados' : `${fator.percentual}%`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
