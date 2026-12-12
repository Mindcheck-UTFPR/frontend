import { NavLink } from 'react-router-dom'
import './historico.css'

export function CabecalhoHistorico() {
  return <>
    <h1>Histórico</h1>
    <p className="history-muted">Seus check-ins e questionários concluídos.</p>
    <aside className="history-callout history-callout--com-icone">
      <img src="/assets/figma/historico-aviso.svg" alt="" width="24" height="24" />
      <div><strong>Aviso importante</strong><p>Os resultados mostrados aqui são para acompanhamento pessoal e não substituem diagnóstico ou orientação profissional.</p></div>
    </aside>
    <nav className="history-tabs" aria-label="Tipo de histórico">
      <NavLink to="/history/check-ins">Check-ins</NavLink>
      <NavLink to="/history/questionnaires">Questionários</NavLink>
    </nav>
  </>
}
