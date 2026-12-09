const TOKEN_ANAHTARI = 'panom_token'

export function tokenAl() {
  return localStorage.getItem(TOKEN_ANAHTARI)
}

export function tokenKaydet(token) {
  localStorage.setItem(TOKEN_ANAHTARI, token)
}

export function tokenSil() {
  localStorage.removeItem(TOKEN_ANAHTARI)
}

export function oturumAcikMi() {
  return Boolean(tokenAl())
}
