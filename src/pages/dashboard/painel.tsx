import { useEffect, useState } from 'react'

import { GraficoHumor } from '../../componentes/moleculas/graficoHumor'
import { ListaFatores } from '../../componentes/moleculas/listaFatores'
import { UltimoResultado } from '../../componentes/moleculas/ultimoResultado'
import { SeletorData } from '../../componentes/moleculas/seletorData'
import { EstadoVazio } from '../../componentes/moleculas/estadoVazio'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { fixtureFatoresDashboard } from '../../features/dashboard/fixtureDashboard'

export function Painel() {
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [inicioAplicado, setInicioAplicado] = useState('')
  const [fimAplicado, setFimAplicado] = useState('')
  const [offline, setOffline] = useState(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false,
  )
  const [periodoAplicado, setPeriodoAplicado] = useState(false)

  useEffect(() => {
    const atualizarConexao = () => setOffline(!navigator.onLine)
    window.addEventListener('online', atualizarConexao)
    window.addEventListener('offline', atualizarConexao)
    return () => {
      window.removeEventListener('online', atualizarConexao)
      window.removeEventListener('offline', atualizarConexao)
    }
  }, [])

  const aplicarPeriodo = () => {
    setInicioAplicado(inicio)
    setFimAplicado(fim)
    setPeriodoAplicado(true)
  }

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

      {periodoAplicado && (
        <p className="dashboard-periodo-aplicado" role="status">
          {inicioAplicado || fimAplicado
            ? `Período selecionado (consulta ainda indisponível): ${inicioAplicado || 'início não informado'} até ${fimAplicado || 'fim não informado'}`
            : 'Período selecionado (consulta ainda indisponível): sem período selecionado'}
        </p>
      )}

      {offline ? (
        <EstadoErro
          titulo="Você está offline"
          mensagem="Reconecte-se à internet para carregar o dashboard."
        />
      ) : (
        <>
          <EstadoVazio
            titulo="Resumo ainda não disponível"
            mensagem="A consulta do dashboard ainda não foi integrada. Os registros existentes continuam disponíveis no histórico."
          />
          <GraficoHumor />
          <ListaFatores fatores={fixtureFatoresDashboard.map((fator) => ({ ...fator }))} />
          <UltimoResultado />
        </>
      )}

      <aside className="dashboard-callout">
        <strong>Acompanhamento pessoal</strong>
        <p>Os dados exibidos não substituem diagnóstico ou orientação profissional.</p>
      </aside>
    </section>
  )
}
