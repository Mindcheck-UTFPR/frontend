import { CabecalhoAdmin } from './cabecalhoAdmin'
import { EstadoErro } from '../../../componentes/moleculas/estadoErro'
import { EstadoVazio } from '../../../componentes/moleculas/estadoVazio'
import { useConsulta } from '../../../features/questionnaires/useConsulta'

type Resposta = { registros: { administradorId: number; ocorridoEm: string; versaoId: number; operacao: string }[] }

export function AuditoriaAdmin() {
  const { dados, erro, tentarNovamente } = useConsulta<Resposta>('/admin/auditoria')
  return (
    <section className="admin-page">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin', rotulo: '← Voltar ao painel' }}>
        <p className="admin-page__eyebrow">Administração</p>
        <h1>Auditoria</h1>
        <p className="admin-page__intro">Quem publicou uma versão e quando. Sem enunciado, resposta ou humor.</p>
      </CabecalhoAdmin>
      {erro ? <EstadoErro mensagem={erro} tentarNovamente={tentarNovamente} /> : !dados ? <p role="status">Carregando publicações…</p> : dados.registros.length === 0 ? <EstadoVazio titulo="Nenhuma publicação registrada" mensagem="A auditoria mostra quem publicou uma versão e quando." /> : (
        <ul className="admin-page__lista">
          {dados.registros.map((registro) => (
            <li className="admin-instrumento" key={`${registro.versaoId}-${registro.ocorridoEm}`}>
              <div className="admin-instrumento__topo">
                <div>
                  <h2>{registro.operacao === 'publicar' ? 'Publicação' : registro.operacao}</h2>
                  <p>Versão {registro.versaoId}</p>
                  <p>{new Date(registro.ocorridoEm).toLocaleString('pt-BR')}</p>
                </div>
                <span className="admin-selo admin-selo--admin">Administrador {registro.administradorId}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
