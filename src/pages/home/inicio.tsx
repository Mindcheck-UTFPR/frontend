import { Link } from 'react-router-dom'

import { IconeInterface } from '../../componentes/atomos/iconeInterface'
import { AtalhoCard } from '../../componentes/moleculas/atalhoCard'
import { EstadoCarregamento } from '../../componentes/moleculas/estadoCarregamento'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { EstadoVazio } from '../../componentes/moleculas/estadoVazio'
import { LinhaSemanalHumor } from '../../componentes/moleculas/linhaSemanalHumor'
import { useSession } from '../../features/auth/use-session'
import { useTelaInicial } from '../../features/home/useTelaInicial'
import type { ServicoTelaInicial } from '../../features/home/telaInicialServico'

const atalhos = [
  { titulo: 'Como você está hoje?', subtitulo: 'Faça seu check-in diário', caminho: '/check-in', icone: 'calendario' as const },
  { titulo: 'Seus questionários', subtitulo: 'Avalie como tem se sentido', caminho: '/questionnaires', icone: 'arquivo' as const },
  { titulo: 'Minha evolução', subtitulo: 'Veja sua evolução', caminho: '/dashboard', icone: 'grafico' as const },
  { titulo: 'Meu histórico', subtitulo: 'Veja check-ins e questionários realizados', caminho: '/history', icone: 'relogio' as const },
]

export function Inicio({ servico }: { servico?: ServicoTelaInicial } = {}) {
  const { user: usuario } = useSession()
  const { estado, recarregar } = useTelaInicial(servico)

  if (estado.status === 'loading') {
    return (
      <section className="home-page">
        <EstadoCarregamento mensagem="Carregando seu resumo…" />
      </section>
    )
  }

  if (estado.status === 'error') {
    return (
      <section className="home-page">
        <EstadoErro
          titulo="Não foi possível carregar seu resumo"
          mensagem={estado.message}
          tentarNovamente={() => void recarregar()}
        />
      </section>
    )
  }

  if (estado.status === 'empty') {
    return (
      <section className="home-page">
        <EstadoVazio
          titulo="Resumo indisponível"
          mensagem="Os dados pessoais ainda não estão disponíveis."
        />
      </section>
    )
  }

  return (
    <section className="home-page">
      <header className="home-page__header">
        <Link to="/profile" className="home-page__avatar" aria-label="Abrir perfil">
          {usuario?.nome.trim().slice(0, 1).toLocaleUpperCase('pt-BR') || 'U'}
        </Link>
        <h1 className="profile-value">{usuario?.nome ? `Olá, ${usuario.nome}!` : 'Olá!'}</h1>
        <p className="home-description">Veja seu resumo e escolha o próximo passo.</p>
      </header>

      <section className="home-week" aria-label="Resumo da semana">
        <div
          className="home-week__sequence"
          aria-label={`${estado.dados.sequenciaCheckins} check-ins consecutivos - valor temporário da MIND-123`}
        >
          <IconeInterface nome="foguinho" tamanho={24} />
          <strong>{estado.dados.sequenciaCheckins}</strong>
        </div>
        <LinhaSemanalHumor dias={estado.dados.diasSemana} />
      </section>

      <div className="home-shortcuts">
        {atalhos.map((atalho) => (
          <AtalhoCard key={atalho.caminho} {...atalho} />
        ))}
      </div>
    </section>
  )
}
