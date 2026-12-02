import { Outlet } from 'react-router-dom'
import { useSession } from '../features/auth/use-session'

// Defesa de interface; a API deve conferir a permissão em cada operação.
export function RotaAdministrativa() {
  const { user } = useSession()
  return user?.papel === 'admin' ? <Outlet /> : (
    <section role="alert">
      <h1>Acesso restrito</h1>
      <p>Esta área é exclusiva para administradores.</p>
    </section>
  )
}
