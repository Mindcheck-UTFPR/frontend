import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CabecalhoAdmin } from './cabecalhoAdmin'
import { Botao } from '../../../componentes/atomos/botao'
import { Selecao } from '../../../componentes/atomos/selecao'
import { AvisoErro } from '../../../componentes/moleculas/avisoErro'
import { CampoFormulario } from '../../../componentes/moleculas/campoFormulario'
import { Dialogo, FecharDialogo } from '../../../componentes/organismos/dialogo'
import { ApiError } from '../../../shared/api/http'
import {
  semIdentificadores,
  servicoQuestionarioAdmin,
  type DimensaoEdicao,
  type FaixaEdicao,
  type PerguntaEdicao,
  type QuestionarioAdmin,
  type ServicoQuestionarioAdmin,
  type TipoPergunta,
  type VersaoAdmin,
} from '../../../features/admin/servicoQuestionarioAdmin'
import './editorQuestionarioAdmin.css'

const tipos: { valor: TipoPergunta; rotulo: string }[] = [
  { valor: 'escala', rotulo: 'Escala' },
  { valor: 'polar', rotulo: 'Polar' },
  { valor: 'escolha_unica', rotulo: 'Escolha única' },
  { valor: 'aberta', rotulo: 'Aberta' },
]

function inteiro(valor: string) {
  return Number(valor)
}

function rascunhoDe(versao: VersaoAdmin) {
  return { id: versao.id, ...semIdentificadores(versao) }
}

export function EditorQuestionarioAdmin({ servico = servicoQuestionarioAdmin }: { servico?: ServicoQuestionarioAdmin } = {}) {
  const { questionarioId } = useParams()
  return questionarioId ? <Edicao key={questionarioId} id={questionarioId} servico={servico} /> : <Criacao servico={servico} />
}

function Criacao({ servico }: { servico: ServicoQuestionarioAdmin }) {
  const navegar = useNavigate()
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [ordem, setOrdem] = useState('1')
  const [versao, setVersao] = useState('1.0')
  const [prazo, setPrazo] = useState('14')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const criar = async (evento: FormEvent) => {
    evento.preventDefault()
    if (ocupado) return
    setOcupado(true)
    setErro('')
    try {
      const resposta = await servico.criar({
        nome: nome.trim(),
        descricao: descricao.trim() || null,
        ordem: inteiro(ordem),
        versao: versao.trim(),
        periodoReaplicacaoDias: inteiro(prazo),
      })
      navegar(`/dashboard/admin/questionarios/${resposta.questionario.id}`)
    } catch (causa) {
      setErro(causa instanceof Error ? causa.message : 'Não foi possível cadastrar o questionário.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="admin-page admin-editor">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin/questionarios', rotulo: '← Voltar aos questionários' }}><h1>Novo questionário</h1></CabecalhoAdmin>
      <p>O cadastro cria um rascunho. A publicação acontece depois, quando perguntas e faixas estiverem completas.</p>
      <AvisoErro message={erro} />
      <form className="admin-editor__form" onSubmit={criar} aria-busy={ocupado}>
        <CampoFormulario id="q-nome" label="Nome" required maxLength={80} value={nome} onChange={(evento) => setNome(evento.target.value)} />
        <CampoFormulario id="q-descricao" label="Descrição" value={descricao} onChange={(evento) => setDescricao(evento.target.value)} />
        <CampoFormulario id="q-ordem" label="Ordem" type="number" required min={1} max={32767} value={ordem} onChange={(evento) => setOrdem(evento.target.value)} />
        <CampoFormulario id="q-versao" label="Versão" required maxLength={20} value={versao} onChange={(evento) => setVersao(evento.target.value)} />
        <CampoFormulario id="q-prazo" label="Prazo para responder de novo (dias)" type="number" required min={1} max={32767} value={prazo} onChange={(evento) => setPrazo(evento.target.value)} />
        <Botao type="submit" disabled={ocupado}>{ocupado ? 'Salvando…' : 'Criar rascunho'}</Botao>
      </form>
    </section>
  )
}

function Edicao({ id, servico }: { id: string; servico: ServicoQuestionarioAdmin }) {
  const [questionario, setQuestionario] = useState<QuestionarioAdmin | null>(null)
  const [versaoId, setVersaoId] = useState<number | null>(null)
  const [perguntas, setPerguntas] = useState<PerguntaEdicao[]>([])
  const [faixas, setFaixas] = useState<FaixaEdicao[]>([])
  const [dimensoes, setDimensoes] = useState<DimensaoEdicao[]>([])
  const [novaVersao, setNovaVersao] = useState('')
  const [erro, setErro] = useState('')
  const [detalhes, setDetalhes] = useState<string[]>([])
  const [aviso, setAviso] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [confirmarPublicacao, setConfirmarPublicacao] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  const aplicar = (atual: QuestionarioAdmin, preferida?: number) => {
    const versao = atual.versoes.find((item) => item.id === preferida) ?? atual.versoes.find((item) => !item.publicadaEm) ?? atual.versoes.at(-1)
    setQuestionario(atual)
    if (!versao) return
    const copia = rascunhoDe(versao)
    setVersaoId(copia.id)
    setPerguntas(copia.perguntas)
    setFaixas(copia.faixas)
    setDimensoes(copia.dimensoes ?? [])
  }

  useEffect(() => {
    let ativo = true
    servico.detalhar(id).then((resposta) => {
      if (ativo) aplicar(resposta.questionario)
    }).catch((causa: unknown) => {
      if (ativo) setErro(causa instanceof Error ? causa.message : 'Não foi possível carregar o questionário.')
    }).finally(() => {
      if (ativo) setCarregando(false)
    })
    return () => { ativo = false }
  }, [id, servico, tentativa])

  const versao = questionario?.versoes.find((item) => item.id === versaoId)
  const imutavel = Boolean(versao?.publicadaEm)
  const original = versao && semIdentificadores(versao)
  const rascunho = { ...(dimensoes.length ? { dimensoes } : {}), perguntas, faixas }
  const rascunhoAlterado = original !== undefined
    && JSON.stringify(rascunho) !== JSON.stringify(original)
  const falha = (causa: unknown) => {
    setAviso('')
    setErro(causa instanceof Error ? causa.message : 'Não foi possível concluir.')
    setDetalhes(causa instanceof ApiError ? Object.values(causa.fields) : [])
  }
  const concluir = async (acao: () => Promise<{ questionario: QuestionarioAdmin }>, mensagem: string, escolher?: (atual: QuestionarioAdmin) => number | undefined) => {
    if (ocupado) return
    setOcupado(true)
    setErro('')
    setDetalhes([])
    try {
      const resposta = await acao()
      aplicar(resposta.questionario, escolher?.(resposta.questionario))
      setAviso(mensagem)
      setConfirmarPublicacao(false)
    } catch (causa) {
      falha(causa)
    } finally {
      setOcupado(false)
    }
  }
  function alterarDimensao(indice: number, alteracao: Partial<DimensaoEdicao>) {
    const codigoAnterior = dimensoes[indice].codigo
    setDimensoes(anteriores => anteriores.map((item, atual) => atual === indice ? { ...item, ...alteracao } : item))
    if (alteracao.codigo !== undefined && codigoAnterior) {
      setPerguntas(anteriores => anteriores.map(item => item.dimensaoCodigo === codigoAnterior ? { ...item, dimensaoCodigo: alteracao.codigo || null } : item))
    }
  }

  return (
    <section className="admin-page admin-editor">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin/questionarios', rotulo: '← Voltar aos questionários' }}><h1>{questionario?.nome || 'Questionário'}</h1></CabecalhoAdmin>
      <p>Questionário publicado não é apagado. Para mudar o conteúdo, crie outra versão.</p>
      {carregando && <p role="status">Carregando questionário…</p>}
      <AvisoErro message={erro} />
      {!carregando && erro && !questionario && <Botao onClick={() => { setErro(''); setCarregando(true); setTentativa(valor => valor + 1) }}>Tentar novamente</Botao>}
      {detalhes.length > 0 && <ul>{detalhes.map((item) => <li key={item}>{item}</li>)}</ul>}
      {aviso && <p role="status">{aviso}</p>}
      {questionario && versao && (
        <>
          <div className="admin-editor__form">
            <Selecao rotulo="Versão" valor={String(versao.id)} desabilitado={ocupado || rascunhoAlterado}
              aoMudar={valor => aplicar(questionario, inteiro(valor))} opcoes={questionario.versoes.map(item => ({
                valor: String(item.id), rotulo: `${item.versao} · ${item.publicadaEm ? 'publicada' : 'rascunho'}`,
              }))} />
            {rascunhoAlterado && <Botao className="button--subtle" disabled={ocupado} onClick={() => aplicar(questionario, versao.id)}>Descartar alterações locais</Botao>}
          </div>
          {imutavel ? (
            <form className="admin-editor__form" onSubmit={(evento) => {
              evento.preventDefault()
              const numero = novaVersao.trim()
              void concluir(() => servico.novaVersao(id, numero), 'Nova versão criada em rascunho.', (atual) => atual.versoes.find((item) => item.versao === numero)?.id)
            }}>
              <p>Versão publicada não pode ser alterada. Crie uma nova versão.</p>
              <CampoFormulario id="nova-versao" label="Número da nova versão" required maxLength={20} value={novaVersao} onChange={(evento) => setNovaVersao(evento.target.value)} />
              <Botao type="submit" disabled={ocupado || !novaVersao.trim()}>{ocupado ? 'Criando…' : 'Criar nova versão'}</Botao>
            </form>
          ) : (
            <form className="admin-editor__form admin-editor__rascunho" onSubmit={(evento) => {
              evento.preventDefault()
              void concluir(() => servico.salvar(id, String(versao.id), rascunho), 'Rascunho salvo.', () => versao.id)
            }} aria-busy={ocupado}>
              <fieldset disabled={ocupado} className="admin-editor__campos">
                {dimensoes.length > 0 && <details className="admin-editor__dimensoes" open>
                  <summary>Dimensões de pontuação</summary>
                  {dimensoes.map((dimensao, indice) => (
                    <article className="home-card" key={indice}>
                      <h2>Dimensão {indice + 1}</h2>
                      <CampoFormulario id={`dim-codigo-${indice}`} label="Código da dimensão" required maxLength={40} value={dimensao.codigo} onChange={e => alterarDimensao(indice, { codigo: e.target.value })} />
                      <CampoFormulario id={`dim-nome-${indice}`} label="Nome da dimensão" required maxLength={120} value={dimensao.nome} onChange={e => alterarDimensao(indice, { nome: e.target.value })} />
                      {dimensao.faixas.map((faixa, faixaIndice) => (
                        <FaixaCampos key={faixaIndice} faixa={faixa} indice={faixaIndice} prefixo={`dim-${indice}`}
                          aoEditar={alteracao => alterarDimensao(indice, { faixas: alterarFaixa(dimensao.faixas, faixaIndice, alteracao) })}
                          aoRemover={() => alterarDimensao(indice, { faixas: dimensao.faixas.filter((_, atual) => atual !== faixaIndice) })} />
                      ))}
                      <Botao type="button" className="button--subtle" onClick={() => alterarDimensao(indice, { faixas: [...dimensao.faixas, faixaVazia()] })}>Adicionar faixa da dimensão</Botao>
                      <Botao type="button" className="button--subtle" onClick={() => {
                        setDimensoes(dimensoes.filter((_, atual) => atual !== indice))
                        setPerguntas(perguntas.map(pergunta => pergunta.dimensaoCodigo === dimensao.codigo ? { ...pergunta, dimensaoCodigo: null } : pergunta))
                      }}>Remover dimensão</Botao>
                    </article>
                  ))}
                </details>}
                <Botao type="button" className="button--subtle" onClick={() => {
                  const ordem = Math.max(0, ...dimensoes.map(dimensao => dimensao.ordem)) + 1
                  const codigos = new Set(dimensoes.map(dimensao => dimensao.codigo))
                  let numero = ordem
                  while (codigos.has(`dimensao-${numero}`)) numero++
                  setDimensoes([...dimensoes, { codigo: `dimensao-${numero}`, nome: '', ordem, faixas: [] }])
                }}>Adicionar dimensão</Botao>
                {perguntas.map((pergunta, indice) => (
                  <article className="home-card" key={`${versao.id}-p-${pergunta.ordem}`}>
                    <h2>Pergunta {indice + 1}</h2>
                    <CampoFormulario id={`pergunta-${indice}`} label="Enunciado" required value={pergunta.texto} onChange={(evento) => setPerguntas(alterarPergunta(perguntas, indice, { texto: evento.target.value }))} />
                    <Selecao rotulo="Tipo" valor={pergunta.tipo} opcoes={tipos} desabilitado={ocupado} aoMudar={valor => {
                      const tipo = valor as TipoPergunta
                      setPerguntas(alterarPergunta(perguntas, indice, { tipo, opcoes: tipo === 'aberta' ? [] : pergunta.opcoes }))
                    }} />
                    {dimensoes.length > 0 && pergunta.tipo !== 'aberta' && <Selecao
                      rotulo="Dimensão" valor={pergunta.dimensaoCodigo ?? ''} desabilitado={ocupado}
                      opcoes={[{ valor: '', rotulo: 'Escolher depois' }, ...dimensoes
                        .filter((dimensao, atual) => dimensao.codigo.trim() && dimensoes.findIndex(item => item.codigo === dimensao.codigo) === atual)
                        .map(dimensao => ({ valor: dimensao.codigo, rotulo: dimensao.nome || dimensao.codigo }))]}
                      aoMudar={valor => setPerguntas(alterarPergunta(perguntas, indice, { dimensaoCodigo: valor || null }))} />}
                    {pergunta.tipo !== 'aberta' && pergunta.opcoes.map((opcao, opcaoIndice) => (
                      <div className="admin-editor__alternativa" key={`${pergunta.ordem}-o-${opcao.ordem}`}>
                        <CampoFormulario id={`opcao-${indice}-${opcaoIndice}`} label={`Alternativa ${opcaoIndice + 1}`} required maxLength={200} value={opcao.texto} onChange={(evento) => setPerguntas(alterarOpcao(perguntas, indice, opcaoIndice, { texto: evento.target.value }))} />
                        <CampoFormulario id={`peso-${indice}-${opcaoIndice}`} label="Peso" type="number" required value={String(opcao.valorNumerico)} onChange={(evento) => setPerguntas(alterarOpcao(perguntas, indice, opcaoIndice, { valorNumerico: inteiro(evento.target.value) }))} />
                        <Botao type="button" className="button--subtle" onClick={() => setPerguntas(alterarPergunta(perguntas, indice, {
                          opcoes: pergunta.opcoes.filter((_, atual) => atual !== opcaoIndice).map((item, atual) => ({ ...item, ordem: atual + 1 })),
                        }))}>Remover alternativa {opcaoIndice + 1}</Botao>
                      </div>
                    ))}
                    {pergunta.tipo !== 'aberta' && <Botao type="button" className="button--subtle" onClick={() => setPerguntas(alterarPergunta(perguntas, indice, { opcoes: [...pergunta.opcoes, { texto: '', valorNumerico: pergunta.opcoes.length, ordem: pergunta.opcoes.length + 1 }] }))}>Adicionar alternativa</Botao>}
                    <Botao type="button" className="button--subtle" onClick={() => setPerguntas(removerPergunta(perguntas, indice))}>Remover pergunta</Botao>
                  </article>
                ))}
                <Botao type="button" onClick={() => setPerguntas([...perguntas, { texto: '', tipo: 'escala', ordem: perguntas.length + 1, obrigatoria: true, opcoes: [] }])}>Adicionar pergunta</Botao>
                {faixas.map((faixa, indice) => (
                  <FaixaCampos key={indice} faixa={faixa} indice={indice} prefixo="geral"
                    aoEditar={alteracao => setFaixas(alterarFaixa(faixas, indice, alteracao))}
                    aoRemover={() => setFaixas(faixas.filter((_, atual) => atual !== indice))} />
                ))}
                <Botao type="button" onClick={() => setFaixas([...faixas, faixaVazia()])}>Adicionar faixa</Botao>
              </fieldset>
              <div className="admin-editor__acoes">
              <Botao type="submit" disabled={ocupado}>Salvar rascunho</Botao>
              {rascunhoAlterado && <p role="status">Salve as alterações do rascunho antes de publicar.</p>}
              <Botao type="button" className="button--subtle" disabled={ocupado || rascunhoAlterado} onClick={() => { setErro(''); setDetalhes([]); setConfirmarPublicacao(true) }}>Publicar</Botao>
              </div>
              <Dialogo aberto={confirmarPublicacao} aoMudar={setConfirmarPublicacao} titulo="Publicar esta versão?"
                descricao="Depois de publicada, esta versão fica disponível e não pode mais ser editada." travado={ocupado}>
                <p>Versão {versao.versao} · {perguntas.length} perguntas · {dimensoes.length} dimensões</p>
                <details><summary>Prévia das perguntas</summary><ol>{perguntas.map(item => <li key={item.ordem}>{item.texto}</li>)}</ol></details>
                <AvisoErro message={erro} />
                {detalhes.length > 0 && <ul>{detalhes.map((item, indice) => <li key={indice}>{item}</li>)}</ul>}
                <Botao type="button" disabled={ocupado} onClick={() => void concluir(() => servico.publicar(id, String(versao.id)), 'Versão publicada.', () => versao.id)}>Confirmar publicação</Botao>
                <FecharDialogo><Botao type="button" className="button--subtle" disabled={ocupado}>Cancelar</Botao></FecharDialogo>
              </Dialogo>
            </form>
          )}
        </>
      )}
    </section>
  )
}

function faixaVazia(): FaixaEdicao {
  return { minimo: 0, maximo: 0, codigo: '', rotulo: '', textoOrientativo: '' }
}

function FaixaCampos({ faixa, indice, prefixo, aoEditar, aoRemover }: {
  faixa: FaixaEdicao; indice: number; prefixo: string; aoEditar: (alteracao: Partial<FaixaEdicao>) => void; aoRemover: () => void
}) {
  const id = `${prefixo}-faixa-${indice}`
  return <article className="home-card">
    <h3>Faixa {indice + 1}</h3>
    <CampoFormulario id={`${id}-codigo`} label="Código" required maxLength={40} value={faixa.codigo} onChange={evento => aoEditar({ codigo: evento.target.value })} />
    <CampoFormulario id={`${id}-rotulo`} label="Rótulo" required maxLength={80} value={faixa.rotulo} onChange={evento => aoEditar({ rotulo: evento.target.value })} />
    <CampoFormulario id={`${id}-min`} label="Mínimo" type="number" required value={String(faixa.minimo)} onChange={evento => aoEditar({ minimo: inteiro(evento.target.value) })} />
    <CampoFormulario id={`${id}-max`} label="Máximo" type="number" required value={String(faixa.maximo)} onChange={evento => aoEditar({ maximo: inteiro(evento.target.value) })} />
    <CampoFormulario id={`${id}-texto`} label="Texto orientativo" required value={faixa.textoOrientativo} onChange={evento => aoEditar({ textoOrientativo: evento.target.value })} hint="Orienta a pessoa. Não é diagnóstico." />
    <Botao type="button" className="button--subtle" onClick={aoRemover}>Remover faixa</Botao>
  </article>
}

function alterarPergunta(perguntas: PerguntaEdicao[], indice: number, parcial: Partial<PerguntaEdicao>) {
  return perguntas.map((item, atual) => (atual === indice ? { ...item, ...parcial } : item))
}
function alterarOpcao(perguntas: PerguntaEdicao[], perguntaIndice: number, opcaoIndice: number, parcial: Partial<PerguntaEdicao['opcoes'][number]>) {
  return alterarPergunta(perguntas, perguntaIndice, {
    opcoes: perguntas[perguntaIndice].opcoes.map((item, atual) => (atual === opcaoIndice ? { ...item, ...parcial } : item)),
  })
}
function alterarFaixa(faixas: FaixaEdicao[], indice: number, parcial: Partial<FaixaEdicao>) {
  return faixas.map((item, atual) => (atual === indice ? { ...item, ...parcial } : item))
}
function removerPergunta(perguntas: PerguntaEdicao[], indice: number) {
  return perguntas.filter((_, atual) => atual !== indice).map((item, atual) => ({ ...item, ordem: atual + 1 }))
}
