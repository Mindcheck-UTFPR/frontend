import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { EntradaSuave } from '../../componentes/modelos/experiencia'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { BaixarRelatorioResultado } from '../../features/questionnaires/baixarRelatorioResultado'
import { useConsulta } from '../../features/questionnaires/useConsulta'
import type { AvaliacaoApi, EscalaPontuacao } from '../../features/questionnaires/apiExecucao'

const dataLocal = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' })

function percentual(pontos: number, escala?: EscalaPontuacao) {
  if (!escala || escala.maximo <= escala.minimo) return null
  return Math.max(0, Math.min(100, Math.round((pontos - escala.minimo) / (escala.maximo - escala.minimo) * 100)))
}

export function ResultadoQuestionario({ origem = 'questionario' }: { origem?: 'questionario' | 'historico' | 'dashboard' } = {}) {
  const { questionnaireId = '', resultId } = useParams()
  const [params] = useSearchParams()
  const id = origem === 'questionario' ? params.get('resultado') : resultId ?? questionnaireId
  const caminho = id ? `/avaliacoes/${encodeURIComponent(id)}` : `/questionarios/${encodeURIComponent(questionnaireId)}/resultado`
  const { dados, erro, tentarNovamente } = useConsulta<{ avaliacao?: AvaliacaoApi; resultado?: AvaliacaoApi }>(caminho)
  const avaliacao = dados?.avaliacao || dados?.resultado
  const resultado = avaliacao && (origem !== 'questionario' || String(avaliacao.questionarioId) === questionnaireId) ? avaliacao.resultado : null
  const total = avaliacao?.versao?.perguntas?.length
  const progresso = resultado ? percentual(resultado.pontuacao, resultado.escala) : null

  return <section className="question-page question-page--resultado">
    <header className="question-result__header">
      <Link to={origem === 'historico' ? '/history/questionnaires' : origem === 'dashboard' ? '/dashboard' : '/questionnaires'}
        aria-label={origem === 'historico' ? 'Voltar ao histórico' : origem === 'dashboard' ? 'Voltar ao dashboard' : 'Voltar aos questionários'}>
        <img src="/assets/figma/resultado-voltar.svg" alt="" width="24" height="24" />
      </Link>
      <h1>{origem === 'historico' ? 'Histórico' : 'Resultado'}</h1>
      {resultado && avaliacao?.concluidaEm && <time className="catalogo-selo" dateTime={avaliacao.concluidaEm}>{dataLocal.format(new Date(avaliacao.concluidaEm))}</time>}
    </header>
    {erro ? <EstadoErro mensagem={erro} tentarNovamente={tentarNovamente} />
      : !dados ? <><p className="catalogo-status" role="status"><span className="question-spinner" aria-hidden="true" />Carregando resultado…</p><div className="catalogo-cartao catalogo-esqueleto" aria-hidden="true"><span /><span /><span /></div></>
      : resultado && avaliacao ? <EntradaSuave>
        <article className="catalogo-cartao question-result__score">
          <h2>{avaliacao.questionarioNome || 'Resultado do questionário'}</h2>
          {total !== undefined && <p>{avaliacao.respostas.length} de {total} questões respondidas</p>}
          <p className="question-section-label">Pontuação</p>
          <p><strong>{resultado.pontuacao}</strong> {resultado.escala ? `de ${resultado.escala.maximo} pontos` : resultado.pontuacao === 1 ? 'ponto' : 'pontos'}</p>
          {progresso !== null && <progress className="question-progress" aria-label="Pontuação na escala do questionário" value={progresso} max={100} />}
          {!resultado.dimensoes?.length && <>
            <span className="catalogo-selo catalogo-selo--verde">{resultado.faixa.rotulo}</span>
            <p className="question-result__interpretacao">{resultado.faixa.textoOrientativo}</p>
          </>}
        </article>
        {Boolean(resultado.dimensoes?.length) && <section aria-labelledby="resultado-dimensoes">
          <h2 id="resultado-dimensoes" className="question-section-label">Resultados por dimensões</h2>
          {resultado.dimensoes?.map(dimensao => {
            const valor = percentual(dimensao.pontuacao, dimensao.escala)
            return <article key={dimensao.codigo} className="catalogo-cartao question-result__dimensao">
            <div className="catalogo-cartao__topo"><div><h3>{dimensao.nome}</h3><span className="catalogo-selo">{dimensao.faixa.rotulo}</span></div>
              <span className={`question-result__pontos${valor === null ? '' : ' question-result__pontos--percentual'}`} style={valor === null ? undefined : { '--pontuacao': `${valor}%` } as CSSProperties}
                aria-label={valor === null ? `${dimensao.pontuacao} pontos` : `${valor}% da escala de pontuação`}><span>{valor === null ? dimensao.pontuacao : `${valor}%`}</span></span></div>
            <p>Interpretação</p><p className="question-result__interpretacao">{dimensao.faixa.textoOrientativo}</p>
            </article>
          })}
        </section>}
        <aside className="question-result__aviso">
          <img src="/assets/figma/resultado-aviso.svg" alt="" width="24" height="24" />
          <div><strong>Aviso importante</strong><p>Este resultado não possui caráter diagnóstico. Em caso de dúvidas, procure um profissional de saúde.</p></div>
        </aside>
        {avaliacao.concluidaEm && avaliacao.id > 0 && <BaixarRelatorioResultado key={avaliacao.id} avaliacaoId={avaliacao.id} />}
    </EntradaSuave> : <p>{avaliacao && !avaliacao.concluidaEm ? 'Em andamento' : 'Não há resultado concluído para esta avaliação.'}</p>}
    {origem === 'questionario' && <footer className="question-result__footer">
      <Link className="button catalogo-contorno" to="/home">Voltar para o início</Link>
      <Link to="/history/questionnaires">Ver histórico de avaliações</Link>
    </footer>}
  </section>
}
