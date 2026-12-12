import type { ReactElement, ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import '../controles.css'

export function Dialogo({ aberto, aoMudar, titulo, descricao, icone, travado = false, children, className = '', overlayClassName = '' }: {
  aberto: boolean; aoMudar: (aberto: boolean) => void; titulo: string; descricao?: string
  travado?: boolean; children: ReactNode; className?: string; overlayClassName?: string; icone?: ReactNode
}) {
  return <Dialog.Root open={aberto} onOpenChange={v => { if (!travado) aoMudar(v) }}>
    <Dialog.Portal><Dialog.Overlay className={`mc-dialog-overlay ${overlayClassName}`}/><Dialog.Content className={`mc-dialog ${className}`} {...(!descricao ? { 'aria-describedby': undefined } : {})} onEscapeKeyDown={e => { if (travado) e.preventDefault() }} onPointerDownOutside={e => { if (travado) e.preventDefault() }}>
      {icone}<Dialog.Title>{titulo}</Dialog.Title>{descricao && <Dialog.Description>{descricao}</Dialog.Description>}{children}
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>
}
export function FecharDialogo({ children }: { children: ReactElement }) {
  return <Dialog.Close asChild>{children}</Dialog.Close>
}
