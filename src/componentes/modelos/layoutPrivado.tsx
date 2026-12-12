import { EntradaSuave } from './experiencia'
import { Outlet, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

import { Cabecalho } from '../organismos/cabecalho'
import { NavegacaoDesktop } from '../organismos/navegacaoDesktop'
import { NavegacaoMobile } from '../organismos/navegacaoMobile'

const LayoutPrivado = ({ acaoConta }: { acaoConta?: ReactNode }) => {
  const { pathname } = useLocation()
  const catalogo = pathname === '/questionnaires' || /^\/questionnaires\/[^/]+\/instructions$/.test(pathname)
  const questionario = /^\/questionnaires\/[^/]+\/(answer|review|result)$/.test(pathname)
    || /^\/(history\/questionnaires|dashboard\/results)\/[^/]+$/.test(pathname)
  const imersivo = questionario || /^\/history\/check-ins\/[^/]+$/.test(pathname)
    || /^\/check-in\/(registrar|editar)$/.test(pathname) || /^\/profile(\/|$)/.test(pathname)
  return (
    <div className={`private-layout${imersivo ? ' private-layout--imersivo' : ''}${questionario ? ' private-layout--questionario' : ''}`}><a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Cabecalho acaoConta={acaoConta} />

      <div className="private-layout__body">
        <aside className="private-layout__desktop-nav">
          <NavegacaoDesktop />
        </aside>

        <main tabIndex={-1} id="conteudo" className="private-layout__content">
          <EntradaSuave key={catalogo ? '/questionnaires' : pathname} className="page-transition"><Outlet /></EntradaSuave>
        </main>
      </div>

      {!imersivo && <NavegacaoMobile />}
    </div>
  )
}

export { LayoutPrivado }
