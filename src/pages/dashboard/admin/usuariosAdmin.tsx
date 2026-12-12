import { CabecalhoAdmin } from './cabecalhoAdmin'
import { EstadoErro } from '../../../componentes/moleculas/estadoErro'
import { EstadoVazio } from '../../../componentes/moleculas/estadoVazio'
import { useConsulta } from '../../../features/questionnaires/useConsulta'

type Resposta = { usuarios: { id: number; nome: string; email: string; papel: 'usuario' | 'admin' }[] }

function inicial(nome: string) {
  return nome.trim().slice(0, 1).toLocaleUpperCase('pt-BR') || '?'
}

export function UsuariosAdmin() {
  const { dados, erro, tentarNovamente } = useConsulta<Resposta>('/admin/usuarios')
  return (
    <section className="admin-page">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin', rotulo: '← Voltar ao painel' }}>
        <p className="admin-page__eyebrow">Administração</p>
        <h1>Usuários autorizados</h1>
        <p className="admin-page__intro">Consulta das contas já cadastradas. Nenhuma conta é criada, alterada ou excluída por aqui.</p>
      </CabecalhoAdmin>
      {erro ? <EstadoErro mensagem={erro} tentarNovamente={tentarNovamente} /> : !dados ? <p role="status">Carregando contas…</p> : dados.usuarios.length === 0 ? <EstadoVazio titulo="Nenhuma conta cadastrada" /> : (
        <ul className="admin-page__lista">
          {dados.usuarios.map((usuario) => (
            <li className="admin-conta" key={usuario.id}>
              <span className="admin-conta__avatar" aria-hidden="true">{inicial(usuario.nome)}</span>
              <div>
                <h2>{usuario.nome}</h2>
                <p>{usuario.email}</p>
              </div>
              <span className={`admin-selo${usuario.papel === 'admin' ? ' admin-selo--admin' : ''}`}>{usuario.papel === 'admin' ? 'Administrador' : 'Estudante'}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
