import { Link } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { Avatar } from '../atomos/avatar'
import { LogoutButton } from '../../features/auth/logout-button'
import type { User } from '../../features/auth/session'
import './menuConta.css'

export function MenuConta({ usuario, foto }: { usuario: User; foto?: string | null }) {
  return <Dialog.Root>
    <Dialog.Trigger className="conta-avatar-trigger" aria-label="Abrir menu da conta">
      <Avatar nome={usuario.nome} foto={foto} />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="mc-dialog-overlay question-dialog-overlay" />
      <Dialog.Content className="conta-drawer">
        <Dialog.Close className="conta-fechar" aria-label="Fechar menu"><img src="/assets/figma/conta-fechar.svg" alt="" width="24" height="24" /></Dialog.Close>
        <div className="conta-identidade">
          <Avatar nome={usuario.nome} foto={foto} />
          <Dialog.Title>{usuario.nome}</Dialog.Title>
          <Dialog.Description>{usuario.email}</Dialog.Description>
        </div>
        <Dialog.Close asChild><Link className="button button--subtle" to="/profile"><img src="/assets/figma/conta-perfil.svg" alt="" width="24" height="24" />Ver perfil</Link></Dialog.Close>
        {usuario.papel === 'admin' && <Dialog.Close asChild><Link className="button button--subtle" to="/dashboard/admin">Painel administrativo</Link></Dialog.Close>}
        <div className="conta-sair"><LogoutButton icone /></div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
