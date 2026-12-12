import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError, http, jsonBody } from '../../shared/api/http'
import { Botao } from '../../componentes/atomos/botao'
import { CampoFormulario } from '../../componentes/moleculas/campoFormulario'
import { AvisoErro } from '../../componentes/moleculas/avisoErro'
import { ModeloAutenticacao } from '../../componentes/modelos/modeloAutenticacao'
import { useSession } from './use-session'

type Config = { termosVersao: string; termosUrl: string | null }
export default function SignupPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [config, setConfig] = useState<Config | null>(null)
  const [configError, setConfigError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fields, setFields] = useState<Record<string, string>>({})
  const [preenchido, setPreenchido] = useState(false)
  const pending = useRef(false)
  useEffect(() => {
    let active = true
    http<Config>('/auth/config')
      .then((value) => {
        if (!active) return
        if (!value.termosVersao || (value.termosUrl && !value.termosUrl.startsWith('https://')))
          throw new Error('Configuração de cadastro inválida.')
        setConfig(value)
        setConfigError('')
      })
      .catch((cause) => {
        if (active) setConfigError(cause.message)
      })
    return () => {
      active = false
    }
  }, [attempt])
  if (session.status === 'authenticated') return <Navigate to="/home" replace />
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending.current || !config?.termosUrl) return
    const form = event.currentTarget
    const data = new FormData(form)
    const nome = String(data.get('nome') || '').trim()
    const email = String(data.get('email') || '').trim()
    const senha = String(data.get('senha') || '')
    const confirmacao = String(data.get('confirmacao') || '')
    const termosAceitos = data.get('termosAceitos') === 'on' && data.get('privacidadeAceita') === 'on'
    const invalid: Record<string, string> = {}
    if (nome.length < 2 || nome.length > 120)
      invalid.nome = 'Informe um nome entre 2 e 120 caracteres.'
    if (!email || !form.querySelector<HTMLInputElement>('#cadastro-email')?.validity.valid)
      invalid.email = 'Informe um e-mail válido.'
    if (senha.length < 8 || senha.length > 128) invalid.senha = 'Use entre 8 e 128 caracteres.'
    if (senha !== confirmacao || !confirmacao)
      invalid.confirmacao = 'As senhas precisam ser iguais.'
    if (!termosAceitos) invalid.termosAceitos = 'Leia e aceite os termos para continuar.'
    setFields(invalid)
    setError('')
    if (Object.keys(invalid).length) {
      form.querySelector<HTMLInputElement>(`[name="${Object.keys(invalid)[0]}"]`)?.focus()
      return
    }
    pending.current = true
    setBusy(true)
    try {
      await http(
        '/auth/cadastro',
        jsonBody({ nome, email, senha, termosAceitos, termosVersao: config.termosVersao }),
      )
      form.reset()
      navigate('/login', { replace: true, state: { created: true } })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível cadastrar.')
      if (cause instanceof ApiError)
        setFields(cause.status === 409 ? { email: cause.message } : cause.fields)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <ModeloAutenticacao backTo="/login" title="Crie sua conta" description="Preencha seus dados para começar a usar o MindCheck.">
      <form onSubmit={submit} onChange={evento => {
        const dados = new FormData(evento.currentTarget)
        setPreenchido(['nome', 'email', 'senha', 'confirmacao', 'termosAceitos', 'privacidadeAceita'].every(campo => Boolean(dados.get(campo))))
      }} noValidate aria-busy={busy}>
        <AvisoErro message={error || configError} />
        {configError && (
          <Botao
            type="button"
            className="button--subtle"
            onClick={() => {
              setConfig(null)
              setConfigError('')
              setAttempt(attempt + 1)
            }}
          >
            Tentar carregar novamente
          </Botao>
        )}
        {!config && !configError && <p role="status">Carregando informações do cadastro…</p>}
        {config && !config.termosUrl && (
          <p role="status">
            Cadastro indisponível: os termos de uso e privacidade ainda não foram publicados.
          </p>
        )}
        <fieldset disabled={busy}>
          <CampoFormulario
            id="cadastro-nome"
            name="nome"
            label="Nome completo"
            placeholder="Seu nome"
            autoComplete="name"
            required
            maxLength={120}
            error={fields.nome}
          />
          <CampoFormulario
            id="cadastro-email"
            name="email"
            label="E-mail"
            type="email"
            placeholder="usuario@email.com"
            autoComplete="email"
            required
            maxLength={255}
            error={fields.email}
          />
          <CampoFormulario
            id="cadastro-senha"
            name="senha"
            label="Senha"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            placeholder="Mínimo de 8 caracteres"
            error={fields.senha}
          />
          <CampoFormulario
            id="cadastro-confirmacao"
            name="confirmacao"
            label="Confirmar senha"
            placeholder="Repita a senha"
            type="password"
            autoComplete="new-password"
            required
            maxLength={128}
            error={fields.confirmacao}
          />
          {config?.termosUrl && (
            <div className="terms-field">
              <label>
                <input
                  type="checkbox"
                  name="termosAceitos"
                  required
                  aria-invalid={Boolean(fields.termosAceitos)}
                  aria-describedby={fields.termosAceitos ? 'termos-error' : undefined}
                />
                <span>
                  Declaro que li e concordo com os{' '}
                  <a href={config.termosUrl} target="_blank" rel="noopener noreferrer">
                    Termos de Uso do MindCheck
                  </a>{' '}
                  (versão {config.termosVersao}).
                </span>
              </label>
              <label>
                <input type="checkbox" name="privacidadeAceita" required aria-invalid={Boolean(fields.termosAceitos)} aria-describedby={fields.termosAceitos ? 'termos-error' : undefined}/>
                <span>Declaro que li e estou ciente da <a href={config.termosUrl} target="_blank" rel="noopener noreferrer">Política de Privacidade</a> e do tratamento dos meus dados.</span>
              </label>
              {fields.termosAceitos && (
                <small className="field-error" id="termos-error">
                  {fields.termosAceitos}
                </small>
              )}
            </div>
          )}
        </fieldset>
        <Botao className="auth-primary" type="submit" disabled={busy || !config?.termosUrl || !preenchido}>
          {busy ? 'Criando conta…' : 'Cadastrar'}
        </Botao>
        <p className="auth-shell__links">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </form>
    </ModeloAutenticacao>
  )
}
