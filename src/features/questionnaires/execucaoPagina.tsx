import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Dialogo, FecharDialogo } from '../../componentes/organismos/dialogo'
import { useSession } from '../auth/use-session'
import { EntradaSuave } from '../../componentes/modelos/experiencia'
import { Botao } from '../../componentes/atomos/botao'
import { AvisoErro } from '../../componentes/moleculas/avisoErro'
import { EstadoErro } from '../../componentes/moleculas/estadoErro'
import { obterSessaoExecucao } from './sessaoExecucao'
import { respostaValida, servicoExecucao, type ServicoExecucao } from './servicoExecucao'
import './execucao.css'

export function ExecucaoPagina({ modo='respostas',servico=servicoExecucao,usuarioId }: {modo?:'respostas'|'revisao';servico?:ServicoExecucao;usuarioId?:number}) {
  const {user}=useSession(), {questionnaireId=''}=useParams()
  const id=usuarioId ?? user?.id
  if(!id || !questionnaireId)return <p role="status">Entre na sua conta para abrir o questionário.</p>
  return <ConteudoExecucao key={`${id}:${questionnaireId}:${modo}`} modo={modo} id={questionnaireId} usuarioId={id} servico={servico}/>
}
function ConteudoExecucao({modo,id,usuarioId,servico}:{modo:'respostas'|'revisao';id:string;usuarioId:number;servico:ServicoExecucao}){
  const [sessao]=useState(()=>obterSessaoExecucao(usuarioId,id,servico))
  const estado=useSyncExternalStore(sessao.subscribe,sessao.getSnapshot)
  const navegar=useNavigate(), [params,setParams]=useSearchParams()
  const [mapa,setMapa]=useState(false), [sair,setSair]=useState(false), [erroLocal,setErroLocal]=useState('')
  const exec=estado.execucao
  const primeiroPendente = exec?.perguntas.findIndex(p => !respostaValida(p, exec.respostas[p.id])) ?? -1
  const pedida = Number(params.get('pergunta'))
  const indice = Math.max(0, Math.min((exec?.perguntas.length ?? 1) - 1,
    Number.isSafeInteger(pedida) && pedida > 0 ? pedida - 1 : primeiroPendente))
  const pergunta=exec?.perguntas[indice]
  const respondidas=exec?.perguntas.filter(p=>respostaValida(p,estado.respostas[p.id])).length??0
  const semSalvar = estado.revisao > estado.revisaoSalva
  const pendentes=exec?.perguntas.filter(p=>p.obrigatoria&&!respostaValida(p,estado.respostas[p.id]))??[]
  useEffect(()=>{void sessao.carregar()},[sessao])
  useEffect(()=>{
    if(estado.revisao<=estado.revisaoSalva || estado.resultadoId)return
    const timer=window.setTimeout(()=>{void sessao.salvar().catch(()=>{})},700)
    return()=>window.clearTimeout(timer)
  },[estado.revisao,estado.revisaoSalva,estado.resultadoId,sessao])
  useEffect(()=>{
    if(estado.revisao<=estado.revisaoSalva)return
    const prevenir=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=''}
    window.addEventListener('beforeunload',prevenir)
    return()=>window.removeEventListener('beforeunload',prevenir)
  },[estado.revisao,estado.revisaoSalva])
  const ir=(i:number)=>{setErroLocal('');setParams({pergunta:String(i+1)});setMapa(false)}
  const sairSalvando=async()=>{try{await sessao.salvar();navegar('/questionnaires')}catch{setErroLocal('Não foi possível salvar. Tente novamente antes de sair.')}}
  const concluir=async()=>{try{const resultado=await sessao.concluir();navegar(`/questionnaires/${id}/result?resultado=${encodeURIComponent(resultado.resultadoId)}`)}catch{setErroLocal('Não foi possível concluir. Suas respostas foram preservadas nesta sessão.')}}
  if (!exec || exec.perguntas.length === 0) {
    return <section className="question-page">
      <Link className="question-back" to="/questionnaires">← Voltar aos questionários</Link>
      {estado.erro || exec ? <EstadoErro mensagem={estado.erro || 'Este questionário ainda não tem perguntas.'} tentarNovamente={exec ? undefined : ()=>void sessao.carregar()} /> :
        <><p className="catalogo-status" role="status"><span className="question-spinner" aria-hidden="true" />Carregando questionário…</p><div className="question-aguarde catalogo-esqueleto" aria-hidden="true"><span /><span /><span /></div></>}
    </section>
  }
  const total = exec.perguntas.length
  return <section className="question-page question-page--execucao" aria-busy={estado.concluindo}>
    <header className="question-heading">
      <button onClick={()=>setSair(true)} aria-label="Sair do questionário" className="question-icon"><img src="/assets/figma/pergunta-fechar.svg" alt="" width="24" height="24" /></button>
      <h1>{exec.nome}</h1>
      <button className="question-icon question-icon--soft" aria-label="Abrir mapa de perguntas" onClick={()=>setMapa(true)}><img src="/assets/figma/pergunta-mapa.svg" alt="" width="24" height="24" /></button>
    </header>
    <div className="question-progress-label"><span>{respondidas}/{total} respondidas</span><span>{Math.round(respondidas/total*100)}%</span></div>
    <div className="question-progress" role="progressbar" aria-label="Progresso do questionário" aria-valuenow={respondidas} aria-valuemax={total}><span style={{ width: `${respondidas / total * 100}%` }} /></div>
    <p className="question-sr-only" role="status">{estado.salvando?'Salvando progresso…':semSalvar?'Alterações ainda não salvas.':'Progresso salvo.'}</p>
    <AvisoErro message={erroLocal || estado.erro}/>
    {pergunta&&<EntradaSuave key={pergunta.id} className="question-step"><fieldset className="question-options" disabled={estado.concluindo}>
      <legend><span className="question-overline">Pergunta {indice+1} de {exec.perguntas.length}{!pergunta.obrigatoria?' • opcional':''}</span><span className="question-text">{pergunta.texto}</span></legend>
      {pergunta.tipo==='aberta'?<label className="question-open">Sua resposta<textarea rows={5} maxLength={pergunta.limiteCaracteres} value={estado.respostas[pergunta.id]??''} onChange={e=>sessao.responder(pergunta.id,e.target.value)}/></label>:pergunta.opcoes.map(opcao=><label key={opcao.id} className={estado.respostas[pergunta.id]===opcao.id?'selecionado':''}><input type="radio" name={pergunta.id} value={opcao.id} checked={estado.respostas[pergunta.id]===opcao.id} onChange={()=>sessao.responder(pergunta.id,opcao.id)}/>{opcao.texto}</label>)}
      {!pergunta.obrigatoria&&estado.respostas[pergunta.id]&&<button className="question-clear" onClick={()=>sessao.responder(pergunta.id,'')}>Limpar resposta</button>}
    </fieldset></EntradaSuave>}
    <footer className="question-actions"><Botao className="question-exit" onClick={()=>setSair(true)}>Sair</Botao><Botao className="catalogo-contorno" disabled={indice===0 || estado.concluindo} onClick={()=>ir(indice-1)}>Voltar</Botao><Botao disabled={estado.concluindo} onClick={()=>{if(pergunta?.obrigatoria&&!respostaValida(pergunta,estado.respostas[pergunta.id])){setErroLocal('Responda a esta pergunta antes de avançar.');return}if(indice===total-1)navegar(`/questionnaires/${id}/review?pergunta=${indice+1}`);else ir(indice+1)}}>{indice===total-1?'Revisar':'Avançar'}</Botao></footer>
    <Dialogo aberto={modo==='revisao'||mapa||sair} aoMudar={aberto=>{if(!aberto){setMapa(false);setSair(false);if(modo==='revisao')navegar(`/questionnaires/${id}/answer?pergunta=${indice+1}`)}}} travado={estado.concluindo}
      titulo={sair?'Sair do questionário?':modo==='revisao'?'Revisar antes de concluir':'Mapa de questões'}
      descricao={sair ? semSalvar ? 'Salve suas respostas para continuar depois de onde parou.' : 'O questionário ainda não foi concluído. Suas respostas foram salvas e você pode retomá-lo posteriormente.' : undefined}
      className={`question-dialog${sair ? ' question-dialog--sair' : ''}`} overlayClassName="question-dialog-overlay">
        <AvisoErro message={erroLocal||estado.erro}/>
        {sair?<><FecharDialogo><Botao>Continuar respondendo</Botao></FecharDialogo><Botao className="catalogo-contorno" disabled={estado.salvando||estado.concluindo} onClick={()=>void sairSalvando()}>Salvar e sair</Botao></>:<>
          <p className="question-dialog__progresso">{respondidas} de {total} respondidas{modo === 'respostas' && ` • Pergunta atual: ${indice + 1}`}</p>
          <p>{modo === 'revisao' ? 'Revise qualquer questão antes de concluir. Toque em uma pergunta para editar a resposta.' : 'Escolha uma pergunta para responder ou editar a resposta.'}</p>
          <div className="question-map">{exec.perguntas.map((p,i)=><button key={p.id} className={`${respostaValida(p,estado.respostas[p.id])?'respondida':''} ${modo === 'respostas' && i === indice ? 'atual' : ''}`} aria-current={modo === 'respostas' && i === indice ? 'step' : undefined} aria-label={`Pergunta ${i+1}, ${respostaValida(p,estado.respostas[p.id])?'respondida':'pendente'}`} onClick={()=>{if(modo==='revisao')navegar(`/questionnaires/${id}/answer?pergunta=${i+1}`);else ir(i)}}>{i+1}</button>)}</div>
          <ul className="question-map-legend"><li className="respondida">Respondida</li><li className="atual">Atual</li><li>Pendente</li></ul>
          {modo==='revisao'&&<>{pendentes.length > 0 && <p className="question-muted">{pendentes.length} pergunta(s) obrigatória(s) pendente(s).</p>}<Botao disabled={pendentes.length>0||estado.concluindo} onClick={()=>void concluir()}>{estado.concluindo?'Concluindo…':'Concluir questionário'}</Botao></>}
          <FecharDialogo><Botao className={modo === 'revisao' ? 'catalogo-contorno' : undefined} disabled={estado.concluindo}>{modo === 'revisao' ? 'Voltar' : 'Voltar à pergunta'}</Botao></FecharDialogo>
        </>}
    </Dialogo>
  </section>
}
export function RevisaoPagina(){return <ExecucaoPagina modo="revisao"/>}
