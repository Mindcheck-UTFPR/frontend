import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Link, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { RecuperacaoPagina } from './recuperacaoPagina'
import { ErroRecuperacao, type ServicoRecuperacao } from './servicoRecuperacao'
beforeEach(() => { vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sem rede'))) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
function abrir(servico?: ServicoRecuperacao, rota = '/password-recovery') { render(<MemoryRouter initialEntries={[rota]}><RecuperacaoPagina servico={servico}/></MemoryRouter>) }
it('valida e-mail e não informa envio com serviço indisponível', async () => {
  abrir()
  fireEvent.click(screen.getByRole('button',{name:'Enviar'}))
  expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('E-mail'),{target:{value:'teste@example.test'}})
  fireEvent.click(screen.getByRole('button',{name:'Enviar'}))
  expect(await screen.findByRole('alert')).toHaveTextContent('ainda não está disponível')
  expect(screen.queryByText(/Se o endereço estiver cadastrado/)).not.toBeInTheDocument()
})
it('não confirma envio se a entrega do link estiver indisponível (503)', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 503 })))
  abrir()
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'teste@example.test' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('ainda não está disponível')
  expect(screen.queryByText(/Se o endereço estiver cadastrado|Nenhum e-mail é enviado/)).not.toBeInTheDocument()
})
it('usa confirmação genérica, respeita espera e impede pedido duplicado', async () => {
  let resolver!: (v:{tentarNovamenteEm:number})=>void
  const solicitar = vi.fn(()=> new Promise<{tentarNovamenteEm:number}>(r=>{resolver=r}))
  abrir({solicitar,redefinir:vi.fn()})
  fireEvent.change(screen.getByLabelText('E-mail'),{target:{value:'teste@example.test'}})
  const b=screen.getByRole('button',{name:'Enviar'}); fireEvent.click(b); fireEvent.click(b)
  expect(solicitar).toHaveBeenCalledTimes(1)
  resolver({tentarNovamenteEm:30})
  expect(await screen.findByRole('status')).toHaveTextContent('Se houver uma conta')
  expect(screen.getByText('Reenviar em 00:30')).toBeInTheDocument()
  expect(screen.getByRole('button',{name:'Enviar'})).toBeDisabled()
})
it('trata token inválido e permite solicitar outro sem guardar a senha', async () => {
  const redefinir=vi.fn().mockRejectedValue(new ErroRecuperacao('link_invalido'))
  abrir({solicitar:vi.fn(),redefinir},'/password-recovery?token=token-somente-de-teste')
  fireEvent.change(screen.getByLabelText('Nova senha',{exact:true}),{target:{value:'senha-ficticia'}})
  fireEvent.change(screen.getByLabelText('Confirmar senha',{exact:true}),{target:{value:'senha-ficticia'}})
  fireEvent.click(screen.getByRole('button',{name:'Salvar nova senha'}))
  expect(await screen.findByRole('alert')).toHaveTextContent('inválido, expirou ou já foi usado')
  fireEvent.click(screen.getByRole('button',{name:'Solicitar novo link'}))
  expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
  expect(screen.queryByLabelText('Nova senha',{exact:true})).not.toBeInTheDocument()
})

it('mantém o token do fragmento apenas em memória depois de limpar a URL', async () => {
  const redefinir = vi.fn().mockResolvedValue(undefined)
  function RotaAtual() {
    const location = useLocation()
    return <output aria-label="URL atual">{location.pathname + location.search + location.hash}</output>
  }
  render(<MemoryRouter initialEntries={['/password-recovery#token=token-fixture']}>
    <RecuperacaoPagina servico={{ solicitar: vi.fn(), redefinir }} />
    <RotaAtual />
  </MemoryRouter>)
  expect(screen.getByLabelText('URL atual')).toHaveTextContent(/^\/password-recovery$/)
  fireEvent.change(screen.getByLabelText('Nova senha', { exact: true }), { target: { value: 'senha-ficticia' } })
  fireEvent.change(screen.getByLabelText('Confirmar senha', { exact: true }), { target: { value: 'senha-ficticia' } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' }))
  expect(await screen.findByText('Senha alterada', { exact: true })).toBeInTheDocument()
  expect(redefinir).toHaveBeenCalledWith({ token: 'token-fixture', senha: 'senha-ficticia' })
})

it('abre o link recebido mesmo na aba onde o pedido foi feito', async () => {
  const solicitar = vi.fn().mockResolvedValue({ tentarNovamenteEm: 60 })
  const redefinir = vi.fn().mockResolvedValue(undefined)
  render(<MemoryRouter initialEntries={['/password-recovery']}>
    <RecuperacaoPagina servico={{ solicitar, redefinir }} />
    <Link to="/password-recovery#token=token-fixture">Abrir e-mail de teste</Link>
  </MemoryRouter>)
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'teste@example.test' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  expect(await screen.findByText('Reenviar em 01:00')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled()
  fireEvent.click(screen.getByRole('link', { name: 'Abrir e-mail de teste' }))
  expect(await screen.findByRole('button', { name: 'Salvar nova senha' })).toBeEnabled()
})
