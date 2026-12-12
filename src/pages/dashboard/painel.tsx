import { useEffect, useState } from 'react'

import { UltimoResultado } from '../../componentes/moleculas/ultimoResultado'
import { SeletorData } from '../../componentes/moleculas/seletorData'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { EstadoCarregamento } from '../../componentes/moleculas/estadoCarregamento'
import { Selecao } from '../../componentes/atomos/selecao'
import { EntradaSuave } from '../../componentes/modelos/experiencia'
import { dataLocalHoje } from '../../features/checkin/servicoCheckin'
import { rotulosHumorDashboard, servicoDashboard, type ResumoDashboard, type ServicoDashboard } from '../../features/dashboard/servicoDashboard'
import { ResumoVisual } from './resumoVisual'
import './painel.css'

const formatadorMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const formatarMes = (mes: string) => formatadorMes.format(new Date(`${mes}-01T12:00:00Z`))

function opcoesPeriodo(mes: string) {
  const [ano, numero] = mes.split('-').map(Number)
  const meses = Array.from({ length: 12 }, (_, indice) => {
    const valor = new Date(Date.UTC(ano, numero - 12 + indice, 1)).toISOString().slice(0, 7)
    const nome = formatarMes(valor)
    return { valor, rotulo: nome[0].toUpperCase() + nome.slice(1) }
  })
  return [...meses, { valor: 'personalizado', rotulo: 'Período personalizado' }]
}

export function Painel({ servico = servicoDashboard }: { servico?: ServicoDashboard } = {}) {
  const mesAtual = dataLocalHoje().slice(0, 7)
  const [mes, setMes] = useState(mesAtual)
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [periodo, setPeriodo] = useState<{ inicio: string; fim: string } | { mes: string }>({ mes: mesAtual })
  const [periodoAplicado, setPeriodoAplicado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [resumo, setResumo] = useState<ResumoDashboard | null>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [tentativa, setTentativa] = useState(0)
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  const chaveConsulta = `${'mes' in periodo ? periodo.mes : `${periodo.inicio}|${periodo.fim}`}|${tentativa}|${offline}`
  const [chaveAnterior, setChaveAnterior] = useState(chaveConsulta)
  if (chaveConsulta !== chaveAnterior) {
    setChaveAnterior(chaveConsulta)
    setCarregando(true)
    setErro('')
  }

  useEffect(() => {
    const atualizarConexao = () => setOffline(!navigator.onLine)
    window.addEventListener('online', atualizarConexao)
    window.addEventListener('offline', atualizarConexao)
    return () => {
      window.removeEventListener('online', atualizarConexao)
      window.removeEventListener('offline', atualizarConexao)
    }
  }, [])

  useEffect(() => {
    if (offline) return
    let ativo = true
    servico.carregar(periodo).then((dados) => {
      if (ativo) setResumo(dados)
    }).catch((causa: unknown) => {
      if (ativo) setErro(causa instanceof Error ? causa.message : 'Não foi possível carregar o dashboard.')
    }).finally(() => {
      if (ativo) setCarregando(false)
    })
    return () => { ativo = false }
  }, [servico, periodo, tentativa, offline])

  const aplicarPeriodo = () => {
    if (mes === 'personalizado' && (!inicio || !fim)) {
      setAviso('Informe a data inicial e a data final.')
      return
    }
    setAviso('')
    setPeriodo(mes === 'personalizado' ? { inicio, fim } : { mes })
    setTentativa(valor => valor + 1)
    setPeriodoAplicado(true)
  }
  const semRegistros = resumo?.resumo.diasRegistrados === 0 && resumo.evolucaoQuestionarios.length === 0

  return (
    <section className="dashboard-page">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Acompanhe seus registros e sua evolução.</p>
      </header>

      <section className="dashboard-period" aria-label="Filtro por período">
        <Selecao rotulo="Período" valor={mes} opcoes={opcoesPeriodo(mesAtual)} aoMudar={setMes} />
        <button type="button" className="button" onClick={aplicarPeriodo}>Filtrar</button>
        {mes === 'personalizado' && <>
          <SeletorData rotulo="Data inicial" valor={inicio} aoMudar={setInicio} maximo={fim || undefined} />
          <SeletorData rotulo="Data final" valor={fim} aoMudar={setFim} minimo={inicio || undefined} />
        </>}
      </section>

      {aviso && <p className="dashboard-periodo-aplicado" role="alert">{aviso}</p>}
      {periodoAplicado && (
        <p className="question-sr-only" role="status">
          {`Período selecionado: ${'mes' in periodo ? formatarMes(periodo.mes) : `${periodo.inicio} até ${periodo.fim}`}`}
        </p>
      )}

      {offline ? <EstadoErro titulo="Você está offline" mensagem="Reconecte-se à internet para carregar o dashboard." /> : carregando ? <EstadoCarregamento mensagem="Carregando seu resumo…" /> : erro ? <EstadoErro mensagem={erro} tentarNovamente={() => setTentativa((valor) => valor + 1)} /> : resumo && (
        semRegistros ? <EntradaSuave className="dashboard-conteudo"><div className="catalogo-cartao catalogo-vazio">
          <span className="catalogo-icone"><img src="/assets/figma/catalogo-vazio.svg" alt="" width="24" height="24" /></span>
          <h3>Ainda não há dados</h3>
          <p>Não há registros {resumo.periodo?.mes ? `para o mês de ${formatarMes(resumo.periodo.mes)}` : 'neste período'}. Faça check-ins e responda questionários para acompanhar sua evolução.</p>
        </div></EntradaSuave> :
        <EntradaSuave className="dashboard-conteudo">
          {resumo.primeiroRegistro && (
            <article className="dashboard-card">
              <h2>Seu primeiro registro</h2>
              <p>{new Date(`${resumo.primeiroRegistro.data}T12:00:00`).toLocaleDateString('pt-BR')} · {rotulosHumorDashboard[resumo.primeiroRegistro.humor]}</p>
              <p>Ainda é cedo para comparar.</p>
            </article>
          )}
          <ResumoVisual dados={resumo} />
          <UltimoResultado evolucao={resumo.evolucaoQuestionarios} />
          <aside className="dashboard-callout">
            <img src="/assets/figma/historico-aviso.svg" alt="" width="24" height="24" />
            <div><strong>Lembrete</strong><p>Os dados exibidos são para acompanhamento pessoal e não substituem orientação profissional.</p></div>
          </aside>
        </EntradaSuave>
      )}

    </section>
  )
}
