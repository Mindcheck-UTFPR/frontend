import { Link } from 'react-router-dom'
import { CabecalhoAdmin } from './cabecalhoAdmin'
import { EstadoErro } from '../../../componentes/moleculas/estadoErro'
import { EstadoVazio } from '../../../componentes/moleculas/estadoVazio'
import { useConsulta } from '../../../features/questionnaires/useConsulta'

type Versao = { id: number; versao: string; ativa: boolean; publicadaEm: string | null }
type Resposta = { questionarios: { id: number; nome: string; ativo: boolean; versoes: Versao[] }[] }

export function QuestionariosAdmin() {
  const { dados, erro, tentarNovamente } = useConsulta<Resposta>('/admin/questionarios')
  return (
    <section className="admin-page">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin', rotulo: '← Voltar ao painel' }}>
        <p className="admin-page__eyebrow">Administração</p>
        <h1>Questionários</h1>
        <p className="admin-page__intro">Rascunhos e versões publicadas. Uma versão publicada não é apagada.</p>
      </CabecalhoAdmin>
      <div className="admin-page__lista">
      <Link className="button" to="/dashboard/admin/questionarios/novo">Novo questionário</Link>
      {erro ? <EstadoErro mensagem={erro} tentarNovamente={tentarNovamente} /> : !dados ? <p role="status">Carregando questionários…</p> : dados.questionarios.length === 0 ? <EstadoVazio titulo="Nenhum questionário cadastrado" mensagem="Crie um rascunho e publique quando a estrutura estiver completa." /> : dados.questionarios.map((item) => (
        <article className="admin-instrumento" key={item.id}>
          <div className="admin-instrumento__topo">
            <h2>{item.nome}</h2>
            <span className={`admin-selo${item.ativo ? ' admin-selo--admin' : ''}`}>{item.ativo ? 'Ativo' : 'Inativo'}</span>
          </div>
          <ul className="admin-versoes">{item.versoes.map((versao) => (
            <li className="admin-versao" key={versao.id}>
              <strong>Versão {versao.versao}</strong>
              <span>{versao.publicadaEm ? `Publicada em ${new Date(versao.publicadaEm).toLocaleDateString('pt-BR')}` : 'Sem publicação'} · {versao.ativa ? 'ativa' : 'inativa'}</span>
            </li>
          ))}</ul>
          <Link className="button button--subtle" to={`/dashboard/admin/questionarios/${item.id}`}>Abrir</Link>
        </article>
      ))}
      </div>
    </section>
  )
}
