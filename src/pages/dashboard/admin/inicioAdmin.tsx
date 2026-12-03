import { Link } from 'react-router-dom'
import { CabecalhoAdmin } from './cabecalhoAdmin'

const modulos = [
  { titulo: 'Questionários', caminho: '/dashboard/admin/questionarios', texto: 'Versões publicadas e rascunhos.' },
  { titulo: 'Usuários autorizados', caminho: '/dashboard/admin/usuarios', texto: 'Contas já cadastradas.' },
  { titulo: 'Auditoria', caminho: '/dashboard/admin/auditoria', texto: 'Publicações registradas.' },
]

export function InicioAdmin() {
  return (
    <section className="admin-page">
      <CabecalhoAdmin>
        <p className="admin-page__eyebrow">Administração</p>
        <h1>Painel administrativo</h1>
        <p>Escolha o módulo administrativo que deseja consultar.</p>
      </CabecalhoAdmin>

      <div className="admin-page__grid">
        {modulos.map((modulo) => (
          <article className="admin-card" key={modulo.caminho}>
            <h2>{modulo.titulo}</h2>
            <p>{modulo.texto}</p>
            <Link aria-label={`Abrir ${modulo.titulo}`} className="button button--subtle" to={modulo.caminho}>Abrir</Link>
          </article>
        ))}
      </div>
    </section>
  )
}
