import { useEffect, useState } from 'react'

import { GraficoHumor } from '../../componentes/moleculas/graficoHumor'
import { ListaFatores } from '../../componentes/moleculas/listaFatores'
import { UltimoResultado } from '../../componentes/moleculas/ultimoResultado'
import { SeletorData } from '../../componentes/moleculas/seletorData'
import { EstadoVazio } from '../../componentes/moleculas/estadoVazio'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { EstadoCarregamento } from '../../componentes/moleculas/estadoCarregamento'
import { fatoresDoResumo, rotulosHumorDashboard, servicoDashboard, type ResumoDashboard, type ServicoDashboard } from '../../features/dashboard/servicoDashboard'

export function Painel({ servico = servicoDashboard }: { servico?: ServicoDashboard } = {}) {
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [periodo, setPeriodo] = useState<{ inicio: string; fim: string } | undefined>()
  const [periodoAplicado, setPeriodoAplicado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [resumo, setResumo] = useState<ResumoDashboard | null>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [tentativa, setTentativa] = useState(0)
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  const chaveConsulta = `${periodo?.inicio ?? ''}|${periodo?.fim ?? ''}|${tentativa}|${offline}`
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
    if ((inicio && !fim) || (!inicio && fim)) {
      setAviso('Informe a data inicial e a data final.')
      return
    }
    setAviso('')
    setPeriodo(inicio && fim ? { inicio, fim } : undefined)
    setPeriodoAplicado(true)
  }
  const semRegistros = resumo?.resumo.diasRegistrados === 0 && resumo.evolucaoQuestionarios.length === 0

  return (
    <section className="dashboard-page">
      <header className="dashboard-header">
        <p className="dashboard-eyebrow">Resumo pessoal</p>
        <h1>Dashboard</h1>
        <p>Acompanhe seus registros e resultados em um período selecionado.</p>
      </header>

      <section className="dashboard-period" aria-label="Filtro por período">
        <SeletorData rotulo="Data inicial" valor={inicio} aoMudar={setInicio} maximo={fim || undefined} />
        <SeletorData rotulo="Data final" valor={fim} aoMudar={setFim} minimo={inicio || undefined} />
        <button type="button" className="button" onClick={aplicarPeriodo}>Filtrar</button>
      </section>

      {aviso && <p className="dashboard-periodo-aplicado" role="alert">{aviso}</p>}
      {periodoAplicado && (
        <p className="dashboard-periodo-aplicado" role="status">
          {periodo ? `Período selecionado: ${periodo.inicio} até ${periodo.fim}` : 'Período selecionado: mês atual'}
        </p>
      )}

      {offline ? <EstadoErro titulo="Você está offline" mensagem="Reconecte-se à internet para carregar o dashboard." /> : carregando ? <EstadoCarregamento mensagem="Carregando seu resumo…" /> : erro ? <EstadoErro mensagem={erro} tentarNovamente={() => setTentativa((valor) => valor + 1)} /> : resumo && (
        <>
          {semRegistros && <EstadoVazio titulo="Nenhum registro neste período" mensagem="Os check-ins e questionários concluídos neste intervalo aparecem aqui." />}
          {resumo.primeiroRegistro && (
            <article className="dashboard-card">
              <h2>Seu primeiro registro</h2>
              <p>{new Date(`${resumo.primeiroRegistro.data}T12:00:00`).toLocaleDateString('pt-BR')} · {rotulosHumorDashboard[resumo.primeiroRegistro.humor]}</p>
              <p>Ainda é cedo para comparar.</p>
            </article>
          )}
          {resumo.resumo.diasRegistrados > 0 && <p>{resumo.resumo.diasRegistrados} check-in(s) no período.{resumo.resumo.mediaSonoHoras !== null ? ` Sono médio: ${resumo.resumo.mediaSonoHoras} h.` : ''}</p>}
          <GraficoHumor serie={resumo.serieHumor} />
          <ListaFatores fatores={fatoresDoResumo(resumo)} />
          <UltimoResultado evolucao={resumo.evolucaoQuestionarios} />
        </>
      )}

      <aside className="dashboard-callout">
        <strong>Acompanhamento pessoal</strong>
        <p>Os dados exibidos não substituem diagnóstico ou orientação profissional.</p>
      </aside>
    </section>
  )
}
