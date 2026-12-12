import { Link } from 'react-router-dom'
import { EntradaSuave } from '../../componentes/modelos/experiencia'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { humores, dataLocalHoje, type CheckinApi } from '../../features/checkin/servicoCheckin'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import './checkinInicio.css'

const semana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const rotuloMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const mesAtual = (hoje: string) => new Date(`${hoje.slice(0,7)}-01T12:00:00Z`)

function horasFormatadas(horas: number | null) {
  if (horas === null) return '—'
  const minutos = Math.round(horas * 60)
  return `${Math.floor(minutos / 60)}h${minutos % 60 ? ` ${minutos % 60}min` : ''}`
}

function ResumoHoje({ registro }: { registro: CheckinApi }) {
  const humor = humores.find(item => item.valor === registro.humor)
  const simNao = (valor: boolean | null) => valor === null ? '—' : valor ? 'Sim' : 'Não'
  return <>
    <div className="checkin-hub__humor">
      {humor && <img src={`/assets/checkin/${humor.imagem}.svg`} alt="" width="48" height="48" />}
      <div><small>Nível de humor</small><strong>{humor?.rotulo}</strong></div>
      {registro.podeEditar && <Link className="button button--subtle" to="/check-in/editar">Editar</Link>}
    </div>
    <dl className="checkin-hub__rotina">
      <div><dt>Estudou</dt><dd>{simNao(registro.estudou)}</dd></div>
      <div><dt>Atividade</dt><dd>{simNao(registro.atividadeFisica)}</dd></div>
      <div><dt>Sono</dt><dd>{horasFormatadas(registro.sonoHoras)}</dd></div>
    </dl>
  </>
}

function Calendario({ hoje, registros }: { hoje: string; registros: CheckinApi[] }) {
  const mes = mesAtual(hoje)
  const total = new Date(Date.UTC(mes.getUTCFullYear(), mes.getUTCMonth() + 1, 0)).getUTCDate()
  const porDia = new Map(registros.map(registro => [registro.data, registro]))
  return <div className="catalogo-cartao checkin-hub__calendario">
    <header><h3>{rotuloMes.format(mes)}</h3><small>{registros.length} {registros.length === 1 ? 'registro' : 'registros'}</small></header>
    <div className="checkin-hub__dias" aria-label="Calendário de check-ins" role="group">
      {semana.map(dia => <span key={dia} className="checkin-hub__semana" aria-label={dia}>{dia[0]}</span>)}
      {Array.from({ length: mes.getUTCDay() }, (_, indice) => <span aria-hidden="true" key={`vazio-${indice}`} />)}
      {Array.from({ length: total }, (_, indice) => {
        const dia = `${hoje.slice(0, 7)}-${String(indice + 1).padStart(2, '0')}`
        const registro = porDia.get(dia)
        const numero = <span className={`checkin-hub__dia${registro ? ` humor--${registro.humor}` : ''}`}>{indice + 1}</span>
        return registro
          ? <Link key={dia} to={`/history/check-ins/${registro.id}`} aria-current={dia === hoje ? 'date' : undefined} aria-label={`${dia.split('-').reverse().join('/')}, ${humores.find(item => item.valor === registro.humor)?.rotulo}`}>{numero}</Link>
          : <span key={dia} aria-current={dia === hoje ? 'date' : undefined}>{numero}</span>
      })}
    </div>
    <ul className="checkin-hub__legenda" aria-label="Legenda de humor">
      {humores.map(humor => <li key={humor.valor}><i className={`humor--${humor.valor}`} />{humor.rotulo}</li>)}
    </ul>
  </div>
}

export function CheckinInicio() {
  const hoje = dataLocalHoje()
  const dia = useConsulta<{ checkin: CheckinApi | null }>('/checkins/hoje')
  const mes = useConsulta<{ checkins: CheckinApi[] }>(`/checkins?dataInicio=${hoje.slice(0,7)}-01&dataFim=${hoje}&limite=31`)
  return <section className="catalogo-questionarios checkin-hub">
    <header className="catalogo-questionarios__topo"><h1>Check-in</h1><p>Nos conte como você está se sentindo hoje e veja seu histórico.</p></header>
    {dia.erro ? <EstadoErro titulo="Não foi possível carregar seu check-in" mensagem={dia.erro} tentarNovamente={dia.tentarNovamente} /> : !dia.dados ?
      <p className="catalogo-status" role="status"><span className="question-spinner" aria-hidden="true" />Consultando seu check-in…</p> :
      <EntradaSuave><article className="catalogo-cartao checkin-hub__hoje">
        <header><h2 className="question-section-label">Check-in de hoje</h2><span className={`catalogo-selo ${dia.dados.checkin ? 'catalogo-selo--verde' : 'checkin-hub__pendente'}`}>{dia.dados.checkin ? 'Concluído' : 'Pendente'}</span></header>
        {dia.dados.checkin ? <ResumoHoje registro={dia.dados.checkin} /> : <><p>Você ainda não realizou o check-in de hoje.</p>
          <Link className="button" to="/check-in/registrar"><span className="mobile-navigation__icon mobile-navigation__icon--checkin" aria-hidden="true" />Registrar check-in</Link></>}
      </article></EntradaSuave>}
    <section aria-labelledby="historico-checkin-mensal">
      <h2 id="historico-checkin-mensal" className="question-section-label">Histórico de check-ins</h2>
      {mes.erro ? <EstadoErro mensagem={mes.erro} tentarNovamente={mes.tentarNovamente} /> : !mes.dados ?
        <p className="catalogo-status" role="status"><span className="question-spinner" aria-hidden="true" />Carregando histórico…</p> :
        <Calendario hoje={hoje} registros={mes.dados.checkins} />}
      <Link className="button catalogo-contorno checkin-hub__historico" to="/history/check-ins">Histórico completo</Link>
    </section>
  </section>
}
