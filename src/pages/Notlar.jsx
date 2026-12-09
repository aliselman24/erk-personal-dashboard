import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './Notlar.css'

function Notlar() {
  const [notlar, setNotlar] = useState([])
  const [yeniNot, setYeniNot] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [presleniyor, setPresleniyor] = useState(false) // YENİ DURUM
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/notlar')
      .then(setNotlar)
      .catch(() => setHata('Notlar yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  function notEkle(olay) {
    olay.preventDefault()
    const metin = yeniNot.trim()
    if (!metin || presleniyor) return

    setPresleniyor(true) // Animasyonu başlat

    // Animasyon bitene kadar bekle
    setTimeout(async () => {
      try {
        const yeni = await api.post('/api/notlar', { metin })
        setNotlar((onceki) => [yeni, ...onceki])
        setYeniNot('') // İçeriği temizle
      } catch {
        setHata('Not eklenemedi.')
      } finally {
        setPresleniyor(false) // Animasyonu sıfırla
      }
    }, 1000)
  }

  async function notSil(id) {
    try {
      await api.delete(`/api/notlar/${id}`)
      setNotlar((onceki) => onceki.filter((not) => not.id !== id))
    } catch {
      setHata('Not silinemedi.')
    }
  }

  return (
    <div className="notlar-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Zihin Havuzu</h1>
        {notlar.length > 0 && <span className="ilerleme-etiketi">{notlar.length} not</span>}
      </div>

      <form className="ekleme-formu" onSubmit={notEkle}>
        {/* Pres animasyonu input'a eklendi */}
        <input
          type="text"
          className={presleniyor ? 'pres-animasyonu' : ''}
          value={yeniNot}
          onChange={(olay) => setYeniNot(olay.target.value)}
          placeholder="Aklına geleni havuza at..."
          disabled={presleniyor}
        />
        <button type="submit" disabled={presleniyor} style={{ minWidth: '120px' }}>
           {presleniyor ? 'Eziliyor 💥' : 'Ekle'}
        </button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : notlar.length === 0 ? (
        <p className="bos-mesaj">Henüz not eklenmedi.</p>
      ) : (
        <ul className="ozel-liste not-listesi">
          {notlar.map((not) => (
            <li key={not.id}>
              <div className="not-govde">
                <span>{not.metin}</span>
                <span className="not-tarih">
                  {new Date(not.tarih).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <button
                type="button"
                className="sil-buton"
                onClick={() => notSil(not.id)}
                aria-label="Notu sil"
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

export default Notlar