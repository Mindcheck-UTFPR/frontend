import { sessionStore } from '../auth/session'
import { useConsulta } from '../questionnaires/useConsulta'

type PerfilVisual = { criadoEm: string; fotoDataUrl: string | null }

export function usePerfilVisual() {
  return useConsulta<{ perfil: PerfilVisual }>('/auth/me/perfil')
}

export async function prepararFoto(arquivo: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) throw new Error('Escolha uma foto JPG, PNG ou WebP.')
  if (arquivo.size > 20 * 1024 * 1024) throw new Error('Escolha uma foto de até 20 MB.')
  const url = URL.createObjectURL(arquivo)
  try {
    const imagem = new Image()
    imagem.src = url
    try { await imagem.decode() } catch { throw new Error('Não foi possível abrir a foto escolhida.') }
    const lado = Math.min(imagem.naturalWidth, imagem.naturalHeight)
    if (!lado || imagem.naturalWidth * imagem.naturalHeight > 64_000_000) throw new Error('Escolha uma imagem com resolução menor.')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const contexto = canvas.getContext('2d')
    if (!contexto) throw new Error('Não foi possível preparar a foto neste navegador.')
    contexto.fillStyle = '#fff'
    contexto.fillRect(0, 0, 256, 256)
    contexto.drawImage(imagem, (imagem.naturalWidth - lado) / 2, (imagem.naturalHeight - lado) / 2, lado, lado, 0, 0, 256, 256)
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('Não foi possível preparar a foto.')), 'image/jpeg', .88,
    ))
  } finally { URL.revokeObjectURL(url) }
}

export async function salvarFoto(foto: Blob | null) {
  return sessionStore.request<{ perfil: PerfilVisual }>('/auth/me/foto', foto
    ? { method: 'PUT', body: await foto.arrayBuffer(), headers: { 'Content-Type': 'image/jpeg' } }
    : { method: 'DELETE' })
}
