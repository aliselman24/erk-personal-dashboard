import { tokenAl, tokenSil } from './kimlikDogrulama'

const API_TABAN = 'http://localhost:8000'

async function istekGonder(yol, secenekler = {}) {
  const token = tokenAl()
  const basliklar = { 'Content-Type': 'application/json', ...secenekler.headers }
  if (token) basliklar.Authorization = `Bearer ${token}`

  const yanit = await fetch(`${API_TABAN}${yol}`, { ...secenekler, headers: basliklar })

  if (yanit.status === 401) {
    tokenSil()
    window.location.href = '/giris'
    throw new Error('Oturum sona erdi')
  }

  if (!yanit.ok) {
    const hata = await yanit.json().catch(() => ({}))
    throw new Error(hata.detail || 'İstek başarısız oldu')
  }

  if (yanit.status === 204) return null
  return yanit.json()
}

export const api = {
  get: (yol) => istekGonder(yol),
  post: (yol, govde) => istekGonder(yol, { method: 'POST', body: JSON.stringify(govde) }),
  patch: (yol, govde) => istekGonder(yol, { method: 'PATCH', body: JSON.stringify(govde) }),
  put: (yol, govde) => istekGonder(yol, { method: 'PUT', body: JSON.stringify(govde) }),
  delete: (yol) => istekGonder(yol, { method: 'DELETE' }),
}
