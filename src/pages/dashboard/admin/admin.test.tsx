import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../features/auth/session', () => ({
  sessionStore: { request: vi.fn() },
}))

import { LayoutPrivado } from '../../../componentes/modelos/layoutPrivado'
import { RotaAdministrativa } from '../../../routes/rotaAdministrativa'
import { RotaPrivada } from '../../../routes/rotaPrivada'
import { sessionStore } from '../../../features/auth/session'
import { AuditoriaAdmin } from './auditoriaAdmin'
import { InicioAdmin } from './inicioAdmin'
import { QuestionariosAdmin } from './questionariosAdmin'
import { UsuariosAdmin } from './usuariosAdmin'

let estadoSessao: {
  status: 'loading' | 'anonymous' | 'authenticated' | 'error'
  user: { id: number; nome: string; email: string; papel: 'usuario' | 'admin' } | null
  message: string
} = {
  status: 'authenticated',
  user: { id: 1, nome: 'Conta Teste', email: 'teste@example.test', papel: 'admin' },
  message: '',
}

vi.mock('../../../features/auth/use-session', () => ({
  useSession: () => estadoSessao,
}))

afterEach(() => {
  cleanup()
})

function renderPrivado(caminho: string) {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <Routes>
        <Route element={<RotaPrivada />}>
          <Route element={<LayoutPrivado acaoConta={null} />}>
            <Route element={<RotaAdministrativa />}>
            <Route path="/dashboard/admin" element={<InicioAdmin />} />
            <Route path="/dashboard/admin/questionarios" element={<QuestionariosAdmin />} />
            <Route path="/dashboard/admin/usuarios" element={<UsuariosAdmin />} />
            <Route path="/dashboard/admin/auditoria" element={<AuditoriaAdmin />} />
            </Route>
          </Route>
        </Route>
        <Route path="/login" element={<h1>Entre ou cadastre-se</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Páginas administrativas MIND-82', () => {
  it.each(['/dashboard/admin', '/dashboard/admin/questionarios', '/dashboard/admin/usuarios', '/dashboard/admin/auditoria'])('recusa conta comum em %s', (caminho) => {
    estadoSessao = { status: 'authenticated', user: { id: 1, nome: 'Conta Teste', email: 'teste@example.test', papel: 'usuario' }, message: '' }
    renderPrivado(caminho)
    expect(screen.getByRole('heading', { name: 'Acesso restrito' })).toBeInTheDocument()
    expect(screen.queryByText('Em breve')).not.toBeInTheDocument()
  })

  it('usuário autenticado acessa /dashboard/admin', () => {
    estadoSessao = {
      status: 'authenticated',
      user: { id: 1, nome: 'Conta Teste', email: 'teste@example.test', papel: 'admin' },
      message: '',
    }

    renderPrivado('/dashboard/admin')

    expect(screen.getByRole('heading', { name: 'Painel administrativo' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Questionários' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Usuários autorizados' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Auditoria' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Abrir / })).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Ir para o perfil' })).toHaveAttribute('href', '/profile')
    expect(screen.queryByText('Em breve')).not.toBeInTheDocument()
  })

  it('usuário não autenticado é redirecionado', () => {
    estadoSessao = { status: 'anonymous', user: null, message: '' }

    renderPrivado('/dashboard/admin')

    expect(screen.getByRole('heading', { name: 'Entre ou cadastre-se' })).toBeInTheDocument()
  })

  it('sessão em carregamento é tratada', () => {
    estadoSessao = { status: 'loading', user: null, message: '' }

    renderPrivado('/dashboard/admin')

    expect(screen.getByRole('status')).toHaveTextContent('Verificando sua sessão')
  })

  it.each([
    ['/dashboard/admin/questionarios', 'Questionários'],
    ['/dashboard/admin/usuarios', 'Usuários autorizados'],
    ['/dashboard/admin/auditoria', 'Auditoria'],
  ] as const)('lista vazia em %s', async (caminho, titulo) => {
    estadoSessao = {
      status: 'authenticated',
      user: { id: 1, nome: 'Conta Teste', email: 'teste@example.test', papel: 'admin' },
      message: '',
    }
    vi.mocked(sessionStore.request).mockResolvedValue(
      caminho.endsWith('usuarios') ? { usuarios: [] } : caminho.endsWith('auditoria') ? { registros: [] } : { questionarios: [] },
    )

    renderPrivado(caminho)

    expect(await screen.findByRole('heading', { name: titulo })).toBeInTheDocument()
    expect(screen.queryByText('Em breve')).not.toBeInTheDocument()
  })

  it('mostra uma conta sem senha nem token', async () => {
    estadoSessao = { status: 'authenticated', user: { id: 1, nome: 'Conta Teste', email: 'teste@example.test', papel: 'admin' }, message: '' }
    vi.mocked(sessionStore.request).mockResolvedValue({ usuarios: [{ id: 2, nome: 'Ana', email: 'ana@example.test', papel: 'usuario' }] })
    renderPrivado('/dashboard/admin/usuarios')
    expect(await screen.findByRole('heading', { name: 'Ana' })).toBeInTheDocument()
    expect(screen.getByText('ana@example.test')).toBeInTheDocument()
    expect(screen.getByText('Estudante')).toBeInTheDocument()
  })
})
