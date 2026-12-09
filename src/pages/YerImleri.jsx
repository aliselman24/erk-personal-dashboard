import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './YerImleri.css'

function YerImleri() {
  const [yerImleri, setYerImleri] = useState([])
  const [baslik, setBaslik] = useState('')
  const [url, setUrl] = useState('')
  const [etiket, setEtiket] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/yer-imleri')
      .then(setYerImleri)
      .catch(() => setHata('Yer imleri yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function yerImiEkle(olay) {
    olay.preventDefault()
    if (!baslik.trim() || !url.trim()) return
    try {
      const yeni = await api.post('/api/yer-imleri', {
        baslik: baslik.trim(),
        url: url.trim(),
        etiket: etiket.trim(),
      })
      setYerImleri((onceki) => [yeni, ...onceki])
      setBaslik('')
      setUrl('')
      setEtiket('')
    } catch {
      setHata('Yer imi eklenemedi.')
    }
  }

  async function yerImiSil(id) {
    try {
      await api.delete(`/api/yer-imleri/${id}`)
      setYerImleri((onceki) => onceki.filter((yerImi) => yerImi.id !== id))
    } catch {
      setHata('Yer imi silinemedi.')
    }
  }

  return (
    <div className="yer-imleri-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Yer İmleri</h1>
        {yerImleri.length > 0 && <span className="ilerleme-etiketi">{yerImleri.length} bağlantı</span>}
      </div>

      <form className="ekleme-formu" onSubmit={yerImiEkle}>
        <input value={baslik} onChange={(olay) => setBaslik(olay.target.value)} placeholder="Başlık" />
        <input value={url} onChange={(olay) => setUrl(olay.target.value)} placeholder="Bağlantı (URL)" />
        <input
          value={etiket}
          onChange={(olay) => setEtiket(olay.target.value)}
          placeholder="Etiket (opsiyonel)"
        />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : yerImleri.length === 0 ? (
        <p className="bos-mesaj">Henüz yer imi eklenmedi.</p>
      ) : (
        <ul className="ozel-liste">
          {yerImleri.map((yerImi) => (
            <li key={yerImi.id}>
              <div className="yer-imi-govde">
                <a
                  className="yer-imi-baslik"
                  href={yerImi.url}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {yerImi.baslik}
                </a>
                <div className="yer-imi-alt-satir">
                  <span>{yerImi.url}</span>
                  {yerImi.etiket && <span className="yer-imi-etiket">{yerImi.etiket}</span>}
                </div>
              </div>
              <button
                type="button"
                className="sil-buton"
                onClick={() => yerImiSil(yerImi.id)}
                aria-label="Yer imini sil"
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

export default YerImleri
