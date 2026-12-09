import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './Yapilacaklar.css'

function Yapilacaklar() {
  const [gorevler, setGorevler] = useState([])
  const [yeniGorev, setYeniGorev] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/gorevler')
      .then(setGorevler)
      .catch(() => setHata('Görevler yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function gorevEkle(olay) {
    olay.preventDefault()
    const metin = yeniGorev.trim()
    if (!metin) return
    try {
      const yeni = await api.post('/api/gorevler', { metin })
      setGorevler((onceki) => [...onceki, yeni])
      setYeniGorev('')
    } catch {
      setHata('Görev eklenemedi.')
    }
  }

  async function tikAtCevir(gorev) {
    try {
      await api.patch(`/api/gorevler/${gorev.id}`, { tamamlandi: !gorev.tamamlandi })
      setGorevler((onceki) =>
        onceki.map((g) => (g.id === gorev.id ? { ...g, tamamlandi: g.tamamlandi ? 0 : 1 } : g)),
      )
    } catch {
      setHata('Görev güncellenemedi.')
    }
  }

  async function gorevSil(id) {
    try {
      await api.delete(`/api/gorevler/${id}`)
      setGorevler((onceki) => onceki.filter((gorev) => gorev.id !== id))
    } catch {
      setHata('Görev silinemedi.')
    }
  }

  const tamamlananSayisi = gorevler.filter((gorev) => gorev.tamamlandi).length

  return (
    <div className="yapilacaklar-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Yapılacaklar</h1>
        {gorevler.length > 0 && (
          <span className="ilerleme-etiketi">
            {tamamlananSayisi} / {gorevler.length} tamamlandı
          </span>
        )}
      </div>

      <form className="ekleme-formu" onSubmit={gorevEkle}>
        <input
          type="text"
          value={yeniGorev}
          onChange={(olay) => setYeniGorev(olay.target.value)}
          placeholder="Yeni görev yaz..."
        />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : gorevler.length === 0 ? (
        <p className="bos-mesaj">Henüz görev eklenmedi.</p>
      ) : (
        <ul className="ozel-liste">
          {gorevler.map((gorev) => (
            <li key={gorev.id} className={gorev.tamamlandi ? 'tamamlandi' : ''}>
              <label className="gorev-etiket">
                <input
                  type="checkbox"
                  checked={Boolean(gorev.tamamlandi)}
                  onChange={() => tikAtCevir(gorev)}
                />
                <span>{gorev.metin}</span>
              </label>
              <button
                type="button"
                className="sil-buton"
                onClick={() => gorevSil(gorev.id)}
                aria-label="Görevi sil"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Yapilacaklar
