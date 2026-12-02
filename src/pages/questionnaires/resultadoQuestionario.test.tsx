import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { ResultadoQuestionario } from './resultadoQuestionario'

vi.mock('../../features/auth/session', () => ({ sessionStore: { request: vi.fn().mockRejectedValue(new Error('Consulta indisponível')) } }))

it('não remove respostas só por abrir a URL de resultado', async () => {
  const key = 'mindcheck:questionnaire:7:draft'
  sessionStorage.setItem(key, JSON.stringify({ q1: 3 }))
  render(
    <MemoryRouter initialEntries={['/questionnaires/7/result']}>
      <Routes>
        <Route path="/questionnaires/:questionnaireId/result" element={<ResultadoQuestionario />} />
      </Routes>
    </MemoryRouter>,
  )
  expect(await screen.findByText('Consulta indisponível')).toBeInTheDocument()
  expect(sessionStorage.getItem(key)).toBe(JSON.stringify({ q1: 3 }))
  sessionStorage.removeItem(key)
})
