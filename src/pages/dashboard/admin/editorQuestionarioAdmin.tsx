import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CabecalhoAdmin } from './cabecalhoAdmin'
import { Botao } from '../../../componentes/atomos/botao'
import { AvisoErro } from '../../../componentes/moleculas/avisoErro'
import { CampoFormulario } from '../../../componentes/moleculas/campoFormulario'
import { ApiError } from '../../../shared/api/http'
import {
  semIdentificadores,
  servicoQuestionarioAdmin,
  type FaixaEdicao,
  type PerguntaEdicao,
  type QuestionarioAdmin,
  type ServicoQuestionarioAdmin,
  type TipoPergunta,
  type VersaoAdmin,
} from '../../../features/admin/servicoQuestionarioAdmin'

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
  return questionarioId ? <Edicao id={questionarioId} servico={servico} /> : <Criacao servico={servico} />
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
    <section className="admin-page">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin/questionarios', rotulo: '← Voltar aos questionários' }}><h1>Novo questionário</h1></CabecalhoAdmin>
      <p>O cadastro cria um rascunho. A publicação acontece depois, quando perguntas e faixas estiverem completas.</p>
      <AvisoErro message={erro} />
      <form onSubmit={criar}>
        <CampoFormulario id="q-nome" label="Nome" required maxLength={80} value={nome} onChange={(evento) => setNome(evento.target.value)} />
        <CampoFormulario id="q-descricao" label="Descrição" value={descricao} onChange={(evento) => setDescricao(evento.target.value)} />
        <CampoFormulario id="q-ordem" label="Ordem" type="number" required min={1} value={ordem} onChange={(evento) => setOrdem(evento.target.value)} />
        <CampoFormulario id="q-versao" label="Versão" required maxLength={20} value={versao} onChange={(evento) => setVersao(evento.target.value)} />
        <CampoFormulario id="q-prazo" label="Prazo para responder de novo (dias)" type="number" required min={1} value={prazo} onChange={(evento) => setPrazo(evento.target.value)} />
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
  const [novaVersao, setNovaVersao] = useState('')
  const [erro, setErro] = useState('')
  const [detalhes, setDetalhes] = useState<string[]>([])
  const [aviso, setAviso] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [origem, setOrigem] = useState({ id, servico })
  if (origem.id !== id || origem.servico !== servico) {
    setOrigem({ id, servico })
    setCarregando(true)
    setErro('')
  }

  const aplicar = (atual: QuestionarioAdmin, preferida?: number) => {
    const versao = atual.versoes.find((item) => item.id === preferida) ?? atual.versoes.find((item) => !item.publicadaEm) ?? atual.versoes.at(-1)
    setQuestionario(atual)
    if (!versao) return
    const copia = rascunhoDe(versao)
    setVersaoId(copia.id)
    setPerguntas(copia.perguntas)
    setFaixas(copia.faixas)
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
  }, [id, servico])

  const versao = questionario?.versoes.find((item) => item.id === versaoId)
  const imutavel = Boolean(versao?.publicadaEm)
  const original = versao && semIdentificadores(versao)
  const rascunho = { ...(original?.dimensoes ? { dimensoes: original.dimensoes } : {}), perguntas, faixas }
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
    } catch (causa) {
      falha(causa)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="admin-page">
      <CabecalhoAdmin voltar={{ caminho: '/dashboard/admin/questionarios', rotulo: '← Voltar aos questionários' }}><h1>{questionario?.nome || 'Questionário'}</h1></CabecalhoAdmin>
      <p>Questionário publicado não é apagado. Para mudar o conteúdo, crie outra versão.</p>
      {carregando && <p role="status">Carregando questionário…</p>}
      <AvisoErro message={erro} />
      {detalhes.length > 0 && <ul>{detalhes.map((item) => <li key={item}>{item}</li>)}</ul>}
      {aviso && <p role="status">{aviso}</p>}
      {questionario && versao && (
        <>
          <label htmlFor="versao-ativa">Versão</label>
          <select id="versao-ativa" value={versaoId ?? ''} onChange={(evento) => aplicar(questionario, inteiro(evento.target.value))}>
            {questionario.versoes.map((item) => <option key={item.id} value={item.id}>{item.versao} · {item.publicadaEm ? 'publicada' : 'rascunho'}</option>)}
          </select>
          {imutavel ? (
            <form onSubmit={(evento) => {
              evento.preventDefault()
              const numero = novaVersao.trim()
              void concluir(() => servico.novaVersao(id, numero), 'Nova versão criada em rascunho.', (atual) => atual.versoes.find((item) => item.versao === numero)?.id)
            }}>
              <p>Versão publicada não pode ser alterada. Crie uma nova versão.</p>
              <CampoFormulario id="nova-versao" label="Número da nova versão" required maxLength={20} value={novaVersao} onChange={(evento) => setNovaVersao(evento.target.value)} />
              <Botao type="submit" disabled={ocupado || !novaVersao.trim()}>{ocupado ? 'Criando…' : 'Criar nova versão'}</Botao>
            </form>
          ) : (
            <form onSubmit={(evento) => evento.preventDefault()}>
              <fieldset disabled={ocupado}>
                {perguntas.map((pergunta, indice) => (
                  <article className="home-card" key={`${versao.id}-p-${pergunta.ordem}`}>
                    <h2>Pergunta {indice + 1}</h2>
                    <CampoFormulario id={`pergunta-${indice}`} label="Enunciado" required value={pergunta.texto} onChange={(evento) => setPerguntas(alterarPergunta(perguntas, indice, { texto: evento.target.value }))} />
                    <label htmlFor={`tipo-${indice}`}>Tipo</label>
                    <select id={`tipo-${indice}`} value={pergunta.tipo} onChange={(evento) => {
                      const tipo = evento.target.value as TipoPergunta
                      setPerguntas(alterarPergunta(perguntas, indice, { tipo, opcoes: tipo === 'aberta' ? [] : pergunta.opcoes }))
                    }}>
                      {tipos.map((tipo) => <option key={tipo.valor} value={tipo.valor}>{tipo.rotulo}</option>)}
                    </select>
                    {pergunta.tipo !== 'aberta' && pergunta.opcoes.map((opcao, opcaoIndice) => (
                      <div key={`${pergunta.ordem}-o-${opcao.ordem}`}>
                        <CampoFormulario id={`opcao-${indice}-${opcaoIndice}`} label={`Alternativa ${opcaoIndice + 1}`} required maxLength={200} value={opcao.texto} onChange={(evento) => setPerguntas(alterarOpcao(perguntas, indice, opcaoIndice, { texto: evento.target.value }))} />
                        <CampoFormulario id={`peso-${indice}-${opcaoIndice}`} label="Peso" type="number" required value={String(opcao.valorNumerico)} onChange={(evento) => setPerguntas(alterarOpcao(perguntas, indice, opcaoIndice, { valorNumerico: inteiro(evento.target.value) }))} />
                      </div>
                    ))}
                    {pergunta.tipo !== 'aberta' && <Botao type="button" className="button--subtle" onClick={() => setPerguntas(alterarPergunta(perguntas, indice, { opcoes: [...pergunta.opcoes, { texto: '', valorNumerico: pergunta.opcoes.length, ordem: pergunta.opcoes.length + 1 }] }))}>Adicionar alternativa</Botao>}
                    <Botao type="button" className="button--subtle" onClick={() => setPerguntas(removerPergunta(perguntas, indice))}>Remover pergunta</Botao>
                  </article>
                ))}
                <Botao type="button" onClick={() => setPerguntas([...perguntas, { texto: '', tipo: 'escala', ordem: perguntas.length + 1, obrigatoria: true, opcoes: [] }])}>Adicionar pergunta</Botao>
                {faixas.map((faixa, indice) => (
                  <article className="home-card" key={`${versao.id}-f-${indice}`}>
                    <h2>Faixa {indice + 1}</h2>
                    <CampoFormulario id={`faixa-codigo-${indice}`} label="Código" required maxLength={40} value={faixa.codigo} onChange={(evento) => setFaixas(alterarFaixa(faixas, indice, { codigo: evento.target.value }))} />
                    <CampoFormulario id={`faixa-rotulo-${indice}`} label="Rótulo" required maxLength={80} value={faixa.rotulo} onChange={(evento) => setFaixas(alterarFaixa(faixas, indice, { rotulo: evento.target.value }))} />
                    <CampoFormulario id={`faixa-min-${indice}`} label="Mínimo" type="number" required value={String(faixa.minimo)} onChange={(evento) => setFaixas(alterarFaixa(faixas, indice, { minimo: inteiro(evento.target.value) }))} />
                    <CampoFormulario id={`faixa-max-${indice}`} label="Máximo" type="number" required value={String(faixa.maximo)} onChange={(evento) => setFaixas(alterarFaixa(faixas, indice, { maximo: inteiro(evento.target.value) }))} />
                    <CampoFormulario id={`faixa-texto-${indice}`} label="Texto orientativo" required value={faixa.textoOrientativo} onChange={(evento) => setFaixas(alterarFaixa(faixas, indice, { textoOrientativo: evento.target.value }))} hint="Orienta a pessoa. Não é diagnóstico." />
                    <Botao type="button" className="button--subtle" onClick={() => setFaixas(faixas.filter((_, item) => item !== indice))}>Remover faixa</Botao>
                  </article>
                ))}
                <Botao type="button" onClick={() => setFaixas([...faixas, { minimo: 0, maximo: 0, codigo: '', rotulo: '', textoOrientativo: '' }])}>Adicionar faixa</Botao>
              </fieldset>
              <Botao type="button" disabled={ocupado} onClick={() => void concluir(() => servico.salvar(id, String(versaoId), rascunho), 'Rascunho salvo.', () => versaoId ?? undefined)}>Salvar rascunho</Botao>
              {rascunhoAlterado && <p role="status">Salve as alterações do rascunho antes de publicar.</p>}
              <Botao type="button" disabled={ocupado || rascunhoAlterado} onClick={() => void concluir(() => servico.publicar(id, String(versaoId)), 'Versão publicada.', () => versaoId ?? undefined)}>Publicar</Botao>
            </form>
          )}
        </>
      )}
    </section>
  )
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
