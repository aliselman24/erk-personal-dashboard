import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { tokenKaydet } from '../utils/kimlikDogrulama'
import '../styles/ortak-liste.css'
import './Giris.css'

function Giris() {
  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [sifre, setSifre] = useState('')
  const [hata, setHata] = useState('')
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const yonlendir = useNavigate()

  async function girisYap(olay) {
    olay.preventDefault()
    setHata('')
    setGonderiliyor(true)
    try {
      const yanit = await fetch('http://localhost:8000/api/giris', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kullaniciAdi, sifre }),
      })
      if (!yanit.ok) {
        const govde = await yanit.json().catch(() => ({}))
        throw new Error(govde.detail || 'Giriş başarısız')
      }
      const veri = await yanit.json()
      tokenKaydet(veri.token)
      yonlendir('/')
    } catch (hataNesnesi) {
      setHata(hataNesnesi.message)
    } finally {
      setGonderiliyor(false)
    }
  }

  return (
    <div className="giris-sayfasi">
      <form className="giris-kart kutucuk" onSubmit={girisYap}>
        <h1>Kişisel Panom</h1>
        <p className="giris-alt-baslik">Devam etmek için giriş yap</p>

        <label>
          Kullanıcı adı
          <input
            value={kullaniciAdi}
            onChange={(olay) => setKullaniciAdi(olay.target.value)}
            autoFocus
          />
        </label>
        <label>
          Şifre
          <input type="password" value={sifre} onChange={(olay) => setSifre(olay.target.value)} />
        </label>

        {hata && <p className="hata-mesaji">{hata}</p>}

        <button type="submit" disabled={gonderiliyor}>
          {gonderiliyor ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>
      </form>
    </div>
  )
}

export default Giris
