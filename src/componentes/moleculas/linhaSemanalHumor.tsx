import type { DiaSemanaHumor } from '../../features/home/telaInicial'

const nomesHumor: Record<Exclude<DiaSemanaHumor['humor'], null>, string> = {
  muito_triste: 'muito mal',
  triste: 'triste',
  neutro: 'neutro',
  bem: 'bem',
  feliz: 'feliz',
}

const imagensHumor: Record<Exclude<DiaSemanaHumor['humor'], null>, string> = {
  muito_triste: '/assets/checkin/muito-mal.svg',
  triste: '/assets/checkin/mal.svg',
  neutro: '/assets/checkin/regular.svg',
  bem: '/assets/checkin/bem.svg',
  feliz: '/assets/checkin/muito-bem.svg',
}

export function LinhaSemanalHumor({ dias }: { dias: DiaSemanaHumor[] }) {
  const descricao = dias
    .map((dia) => `${dia.rotulo}: ${dia.humor ? nomesHumor[dia.humor] : 'sem check-in ou dia futuro'}`)
    .join('; ')

  return (
    <ol className="weekly-mood" aria-label={`Resumo semanal. ${descricao}`}>
      {dias.map((dia) => (
        <li key={dia.rotulo} className={dia.atual ? 'weekly-mood__day weekly-mood__day--current' : 'weekly-mood__day'}>
          <span
            className={`weekly-mood__circle weekly-mood__circle--${dia.humor ?? 'vazio'}`}
            aria-hidden="true"
          >
            {dia.humor ? (
              <img
                className="weekly-mood__face"
                src={imagensHumor[dia.humor]}
                alt=""
              />
            ) : null}
          </span>
          <span className="weekly-mood__label">{dia.rotulo}</span>
        </li>
      ))}
    </ol>
  )
}
