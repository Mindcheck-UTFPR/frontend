import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useSession } from '../../../features/auth/use-session'

export function CabecalhoAdmin({ voltar, children }: { voltar?: { caminho: string; rotulo: string }; children: ReactNode }) {
  const { user } = useSession()
  const letra = user?.nome.trim().slice(0, 1).toLocaleUpperCase('pt-BR') || 'U'
  return (
    <header className="admin-page__header">
      {voltar && <Link className="admin-page__voltar" to={voltar.caminho}>{voltar.rotulo}</Link>}
      <div className="admin-page__titulo">{children}</div>
      <Link to="/profile" className="admin-page__perfil" aria-label="Ir para o perfil">
        <span aria-hidden="true">{letra}</span>
        Perfil
      </Link>
    </header>
  )
}
