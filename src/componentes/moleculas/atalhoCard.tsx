import { Link } from 'react-router-dom'

import type { NomeIcone } from '../atomos/iconeInterface'

import { IconeInterface } from '../atomos/iconeInterface'

type AtalhoCardProps = {
  titulo: string
  subtitulo: string
  caminho: string
  icone: NomeIcone
}

export function AtalhoCard({ titulo, subtitulo, caminho, icone }: AtalhoCardProps) {
  return (
    <Link className="home-shortcut-card" to={caminho} aria-label={`${titulo}. ${subtitulo}`}>
      <span className="home-shortcut-card__icon" aria-hidden="true">
        <IconeInterface nome={icone} tamanho={30} />
      </span>
      <span className="home-shortcut-card__copy">
        <strong>{titulo}</strong>
        <span>{subtitulo}</span>
      </span>
      <span className="home-shortcut-card__chevron" aria-hidden="true">
        <IconeInterface nome="direita" tamanho={30} />
      </span>
    </Link>
  )
}
