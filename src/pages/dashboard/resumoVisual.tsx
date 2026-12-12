import type { CSSProperties } from 'react'
import { rotulosHumorDashboard, type ResumoDashboard } from '../../features/dashboard/servicoDashboard'
import './resumoVisual.css'

const idioma = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' })
function horas(valor: number | null) {
  if (valor === null) return '—'
  const minutos = Math.round(valor * 60)
  return `${Math.floor(minutos / 60)}h ${minutos % 60}m`
}

function datasDoPeriodo(inicio: string, total: number) {
  const data = new Date(`${inicio}T12:00:00Z`)
  return Array.from({ length: total }, () => {
    const iso = data.toISOString().slice(0, 10)
    data.setUTCDate(data.getUTCDate() + 1)
    return iso
  })
}

export function ResumoVisual({ dados }: { dados: ResumoDashboard }) {
  const { resumo, periodo, serieHumor, serieSono, fatores } = dados
  const dias = datasDoPeriodo(periodo.dataInicio, periodo.diasTotais)
  const humorPorData = new Map(serieHumor.map(dia => [dia.data, dia.humor]))
  const sonoPorData = new Map(serieSono.map(dia => [dia.data, dia]))
  const escalaSono = Math.max(8, ...serieSono.map(dia => dia.horas))
  const estilo = { '--dias': dias.length || 1 } as CSSProperties
  const mes = periodo.mes ? idioma.format(new Date(`${periodo.mes}-01T12:00:00Z`)) : null
  const dataVisivel = (dia: string, indice: number) => indice === 0 || indice === dias.length - 1 || Number(dia.slice(-2)) % 5 === 0
  return <section className="catalogo-cartao dashboard-resumo-visual" aria-labelledby="dashboard-visual-titulo">
    <header className="catalogo-cartao__topo">
      <h2 id="dashboard-visual-titulo">Bem-estar{mes ? ` em ${mes}` : ' no período'}</h2>
      <span className="catalogo-selo catalogo-selo--verde">{periodo.diasTotais} {periodo.diasTotais === 1 ? 'dia' : 'dias'}</span>
    </header>
    <section aria-labelledby="dashboard-humor">
      <header><h3 id="dashboard-humor">Evolução do humor</h3><span>{resumo.humorPredominante ? `Humor do período: ${rotulosHumorDashboard[resumo.humorPredominante]}` : 'Sem registros'}</span></header>
      <div className="dashboard-resumo-visual__rolagem" tabIndex={dias.length > 31 ? 0 : undefined} role={dias.length > 31 ? 'region' : undefined} aria-label={dias.length > 31 ? 'Dias e registros de humor' : undefined}>
        <div className="dashboard-resumo-visual__dias" style={estilo} role="img" aria-label="Gráfico da evolução do humor no período">
          {dias.map((dia, indice) => {
            const humor = humorPorData.get(dia)
            return <div key={dia}><span className={`dashboard-humor-barra${humor ? ` humor--${humor}` : ''}`} />
              <small>{dataVisivel(dia, indice) ? dia.slice(-2) : ''}</small></div>
          })}
        </div>
      </div>
      <ul className="checkin-hub__legenda" aria-label="Legenda de humor">
        {Object.entries(rotulosHumorDashboard).map(([valor, texto]) => <li key={valor}><i className={`humor--${valor}`} />{texto}</li>)}
      </ul>
      <div className="question-sr-only"><table><caption>Alternativa textual ao gráfico de humor</caption><tbody>
        {serieHumor.length ? serieHumor.map(dia => <tr key={dia.data}><th scope="row">{dia.data.split('-').reverse().join('/')}</th><td>{rotulosHumorDashboard[dia.humor]}</td></tr>) : <tr><th scope="row">Período</th><td>Nenhum registro</td></tr>}
      </tbody></table></div>
    </section>
    <section aria-labelledby="dashboard-sono">
      <header><h3 id="dashboard-sono">Sono</h3><span>Média: {horas(resumo.mediaSonoHoras)}</span></header>
      <div className="dashboard-resumo-visual__rolagem" tabIndex={dias.length > 31 ? 0 : undefined} role={dias.length > 31 ? 'region' : undefined} aria-label={dias.length > 31 ? 'Dias e horas de sono' : undefined}>
        <div className="dashboard-resumo-visual__dias" style={estilo} role="img" aria-label="Gráfico de horas de sono">
          {dias.map((dia, indice) => {
            const sono = sonoPorData.get(dia)
            return <div key={dia}><span className="dashboard-sono-barra"><span className={sono?.abaixoMinimo ? 'dashboard-sono-barra--curta' : ''} style={{ height: sono ? `${sono.horas / escalaSono * 100}%` : '0%' }} /></span>
              <small>{dataVisivel(dia, indice) ? dia.slice(-2) : ''}</small></div>
          })}
        </div>
      </div>
      <p>Barras claras: noites com menos de 6h de sono.</p>
      <div className="question-sr-only"><table><caption>Alternativa textual ao gráfico de sono</caption><tbody>
        {serieSono.length ? serieSono.map(dia => <tr key={dia.data}><th scope="row">{dia.data.split('-').reverse().join('/')}</th><td>{horas(dia.horas)}</td></tr>) : <tr><th scope="row">Período</th><td>Nenhum registro</td></tr>}
      </tbody></table></div>
    </section>
    <section className="dashboard-resumo-visual__rotina" aria-label="Fatores mais registrados">
      {[
        { nome: 'Estudou', valor: fatores.estudou },
        { nome: 'Atividade física', valor: fatores.atividadeFisica },
      ].map(({ nome, valor }) => <div key={nome}><h3>{nome}</h3><p>{valor.diasSim}/{valor.totalDiasPeriodo} dias</p>
        <progress aria-label={nome} className="question-progress" value={valor.diasSim} max={valor.totalDiasPeriodo || 1} />
      </div>)}
      <div className="question-sr-only"><table><caption>Alternativa textual dos fatores mais registrados</caption><tbody>
        <tr><th scope="row">Sono</th><td>{horas(fatores.sonoHoras.media)}</td></tr>
        <tr><th scope="row">Estudo</th><td>{fatores.estudou.diasSim} dias</td></tr>
        <tr><th scope="row">Atividade física</th><td>{fatores.atividadeFisica.diasSim} dias</td></tr>
        <tr><th scope="row">Humor</th><td>{resumo.humorPredominante ? rotulosHumorDashboard[resumo.humorPredominante] : 'Sem registros'}</td></tr>
      </tbody></table></div>
    </section>
  </section>
}
