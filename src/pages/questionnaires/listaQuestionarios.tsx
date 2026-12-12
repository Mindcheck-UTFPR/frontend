import { Link, Outlet } from 'react-router-dom'
import { Botao } from '../../componentes/atomos/botao'
import { EntradaSuave } from '../../componentes/modelos/experiencia'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { ItemCatalogo } from '../../features/questionnaires/apiExecucao'
import './questionarios.css'

const dataLocal = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' })

function Esqueleto() {
  return <div className="catalogo-cartao catalogo-esqueleto" aria-hidden="true"><span /><span /><span /></div>
}

function CarregandoCatalogo() {
  return <>
    <p className="catalogo-status" role="status"><span className="question-spinner" aria-hidden="true" />Carregando questionários…</p>
    <div aria-hidden="true">
      <p className="question-section-label">Em andamento</p>
      <Esqueleto />
      <p className="question-section-label">Questionários disponíveis</p>
      <Esqueleto />
      <Esqueleto />
    </div>
  </>
}

function FalhaCatalogo({ tentarNovamente }: { tentarNovamente: () => void }) {
  return <div className="catalogo-falha">
    <div role="alert">
      <span className="catalogo-icone"><img src="/assets/figma/catalogo-erro.svg" alt="" width="24" height="24" /></span>
      <h2>Não foi possível carregar</h2>
      <p>Não conseguimos carregar seus questionários. Tente novamente para ver os questionários em andamento e disponíveis.</p>
    </div>
    <Botao onClick={tentarNovamente}><img src="/assets/figma/catalogo-repetir.svg" alt="" width="24" height="24" />Tentar novamente</Botao>
    <Link to="/home">Voltar ao início</Link>
  </div>
}

function CartaoQuestionario({ item }: { item: ItemCatalogo }) {
  const { progresso, versao } = item
  const retomar = item.rascunhoId != null
  const total = versao?.totalPerguntas
  return <article className={`catalogo-cartao${retomar ? ' catalogo-cartao--rascunho' : ''}`}>
    <div className="catalogo-cartao__topo">
      <h3>{item.nome}</h3>
      {retomar && progresso ? <span className="catalogo-selo catalogo-selo--azul">{progresso.respondidas}/{progresso.total}</span>
        : !retomar && total !== undefined && <span className="catalogo-selo">{total} {total === 1 ? 'pergunta' : 'perguntas'}</span>}
    </div>
    {retomar ? progresso && <>
      <progress className="question-progress" aria-label={`Progresso de ${item.nome}`} value={progresso.respondidas} max={progresso.total || 1} />
      <p>{progresso.respondidas} de {progresso.total} perguntas respondidas</p>
    </> : item.descricao && <p>{item.descricao}</p>}
    <div className="catalogo-cartao__acoes">
      <small>{retomar ? 'Retome de onde parou' : item.podeResponder ? 'Leia as instruções antes de iniciar' : item.disponivelEm
        ? `Disponível em ${dataLocal.format(new Date(item.disponivelEm))}` : 'Aguarde o prazo para responder de novo'}</small>
      <Link className={`button${retomar ? '' : ' catalogo-contorno'}`} state={{ doCatalogo: true }} to={`${item.id}/instructions`}>{retomar ? 'Retomar' : 'Detalhes'}</Link>
    </div>
  </article>
}

export function ListaQuestionarios() {
  const { dados, erro, tentarNovamente } = useConsulta<{ questionarios: ItemCatalogo[] }>('/questionarios')
  const rascunhos = dados?.questionarios.filter(item => item.rascunhoId != null) ?? []
  const disponiveis = dados?.questionarios.filter(item => item.rascunhoId == null) ?? []

  return <section className="catalogo-questionarios">
    <header className="catalogo-questionarios__topo">
      <h1>Questionários</h1>
      <p>Escolha um questionário para começar.</p>
    </header>
    {erro ? <FalhaCatalogo tentarNovamente={tentarNovamente} /> : !dados ? <CarregandoCatalogo /> :
      <EntradaSuave>
        <section aria-labelledby="catalogo-rascunhos">
          <div className="catalogo-secao__topo">
            <h2 id="catalogo-rascunhos" className="question-section-label">Em andamento</h2>
            {rascunhos.length > 0 && <span className="catalogo-selo catalogo-selo--verde">Salvo</span>}
          </div>
          {rascunhos.length > 0 ? rascunhos.map(item => <CartaoQuestionario key={item.id} item={item} />)
            : <p className="catalogo-cartao catalogo-cartao--simples">Nenhum questionário em andamento.</p>}
        </section>
        <section aria-labelledby="catalogo-disponiveis">
          <h2 id="catalogo-disponiveis" className="question-section-label">Questionários disponíveis</h2>
          {disponiveis.length > 0 ? disponiveis.map(item => <CartaoQuestionario key={item.id} item={item} />)
            : <div className="catalogo-cartao catalogo-vazio">
              <span className="catalogo-icone"><img src="/assets/figma/catalogo-vazio.svg" alt="" width="24" height="24" /></span>
              <h3>Nenhum questionário disponível</h3>
              <p>Não há questionários disponíveis no momento. Estamos preparando novos questionários para você.</p>
            </div>}
        </section>
      </EntradaSuave>}
    <Outlet />
  </section>
}
