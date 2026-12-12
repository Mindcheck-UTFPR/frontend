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
import { EntradaSuave } from '../../componentes/modelos/experiencia'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { ItemCatalogo } from '../../features/questionnaires/apiExecucao'
import { usePerfilVisual } from '../../features/profile/fotoPerfil'
import { MenuConta } from '../../componentes/organismos/menuConta'
import './inicio.css'

const atalhos = [
  { titulo: 'Como você está hoje?', subtitulo: 'Faça seu check-in diário', caminho: '/check-in', icone: 'calendario' as const },
  { titulo: 'Seus questionários', subtitulo: 'Avalie como tem se sentido', caminho: '/questionnaires', icone: 'arquivo' as const },
  { titulo: 'Minha evolução', subtitulo: 'Veja sua evolução', caminho: '/dashboard', icone: 'grafico' as const },
  { titulo: 'Meu histórico', subtitulo: 'Veja check-ins e questionários realizados', caminho: '/history', icone: 'relogio' as const },
]

function PrimeiroCheckin() {
  const { dados } = useConsulta<{ questionarios: ItemCatalogo[] }>('/questionarios')
  const rascunhos = dados?.questionarios.filter(item => item.rascunhoId != null)
  return <EntradaSuave>
    <section className="home-checkin">
      <div className="home-first-checkin__titulo">
        <span className="home-first-checkin__icone"><span className="mobile-navigation__icon mobile-navigation__icon--checkin" aria-hidden="true" /></span>
        <div><h2>Faça seu primeiro check-in</h2><p>Como você está se sentindo hoje?</p></div>
      </div>
      <Link className="button" to="/check-in/registrar">Fazer check-in</Link>
    </section>
    <h2 className="question-section-label">Questionários</h2>
    {rascunhos && <article className="catalogo-cartao home-first-checkin__card">
      <h3>Questionários em andamento</h3>
      {rascunhos.length ? <ul>{rascunhos.map(item => <li key={item.id}><Link to={`/questionnaires/${item.id}/instructions`}>{item.nome}</Link></li>)}</ul>
        : <p>Você ainda não iniciou um questionário.</p>}
    </article>}
    <article className="catalogo-cartao home-first-checkin__card">
      <h3>Inicie um novo questionário</h3>
      <p>Escolha entre os questionários disponíveis e descubra mais sobre como você tem se sentido.</p>
      <Link className="button catalogo-contorno" to="/questionnaires">Ver questionários disponíveis</Link>
    </article>
  </EntradaSuave>
}

export function Inicio({ servico }: { servico?: ServicoTelaInicial } = {}) {
  const { user: usuario } = useSession()
  const { dados: visual } = usePerfilVisual()
  const { estado, recarregar } = useTelaInicial(servico)
  const primeiroUso = estado.status === 'ready' && estado.dados.primeiroUso && usuario?.papel !== 'admin'

  return (
    <section className="home-page">
      <header className="home-page__header">
        <div className="home-titulo__linha">{usuario && <MenuConta usuario={usuario} foto={visual?.perfil?.fotoDataUrl} />}
        {estado.status === 'ready' && estado.dados.sequenciaCheckins !== null && <span className="home-sequencia" aria-label={`${estado.dados.sequenciaCheckins} check-ins consecutivos`}><IconeInterface nome="foguinho" /><strong>{estado.dados.sequenciaCheckins} {estado.dados.sequenciaCheckins === 1 ? 'dia' : 'dias'}</strong></span>}</div>
        <h1 className="profile-value">{usuario?.nome ? `Olá, ${usuario.nome.trim().split(/\s+/)[0]}!` : 'Olá!'}</h1>
        <p className="home-description">{usuario?.papel === 'admin' ? 'Conta administrativa. O painel fica separado dos registros pessoais.' : 'Veja seu resumo e escolha o próximo passo.'}</p>
      </header>

      {estado.status === 'loading' && <EstadoCarregamento mensagem="Carregando seu resumo…" />}
      {estado.status === 'error' && <EstadoErro titulo="Não foi possível carregar seu resumo" mensagem={estado.message} tentarNovamente={() => void recarregar()} />}
      {estado.status === 'empty' && <EstadoVazio titulo="Resumo indisponível" mensagem="Os dados pessoais ainda não estão disponíveis." />}
      {estado.status === 'ready' && !primeiroUso && <section className="home-week" aria-label="Resumo da semana">
        <h2 className="home-week__titulo"><IconeInterface nome="foguinho" />Um dia de cada vez</h2>
        <LinhaSemanalHumor dias={estado.dados.diasSemana} />
      </section>}

      {primeiroUso ? <PrimeiroCheckin /> : <div className="home-shortcuts">
        {atalhos.map((atalho) => (
          <AtalhoCard key={atalho.caminho} {...atalho} />
        ))}
      </div>}
    </section>
  )
}
