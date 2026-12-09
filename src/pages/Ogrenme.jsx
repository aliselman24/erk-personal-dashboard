import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './Ogrenme.css'

function Ogrenme() {
  const [kayitlar, setKayitlar] = useState([])
  const [ad, setAd] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/ogrenme')
      .then(setKayitlar)
      .catch(() => setHata('Kayıtlar yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function kayitEkle(olay) {
    olay.preventDefault()
    if (!ad.trim()) return
    try {
      const yeni = await api.post('/api/ogrenme', { ad: ad.trim(), yuzde: 0 })
      setKayitlar((onceki) => [...onceki, yeni])
      setAd('')
    } catch {
      setHata('Kayıt eklenemedi.')
    }
  }

  async function yuzdeGuncelle(kayit, yeniYuzde) {
    setKayitlar((onceki) =>
      onceki.map((k) => (k.id === kayit.id ? { ...k, yuzde: yeniYuzde } : k)),
    )
    try {
      await api.patch(`/api/ogrenme/${kayit.id}`, { yuzde: yeniYuzde })
    } catch {
      setHata('Güncellenemedi.')
    }
  }

  async function kayitSil(id) {
    try {
      await api.delete(`/api/ogrenme/${id}`)
      setKayitlar((onceki) => onceki.filter((k) => k.id !== id))
    } catch {
      setHata('Silinemedi.')
    }
  }

  return (
    <div className="ogrenme-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Öğrenme İlerlemesi</h1>
      </div>

      <form className="ekleme-formu" onSubmit={kayitEkle}>
        <input
          value={ad}
          onChange={(olay) => setAd(olay.target.value)}
          placeholder="Kurs / sertifika adı"
        />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : kayitlar.length === 0 ? (
        <p className="bos-mesaj">Henüz kayıt eklenmedi.</p>
      ) : (
        <ul className="ozel-liste">
          {kayitlar.map((kayit) => (
            <li key={kayit.id} className="ogrenme-satiri">
              <div className="ogrenme-ust-satir">
                <span className="ogrenme-adi">{kayit.ad}</span>
                <span className="ogrenme-yuzde">%{kayit.yuzde}</span>
              </div>
              <div className="ilerleme-cubugu-dis">
                <div className="ilerleme-cubugu-ic" style={{ width: `${kayit.yuzde}%` }} />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={kayit.yuzde}
                className="ogrenme-kaydirici"
                onChange={(olay) => yuzdeGuncelle(kayit, Number(olay.target.value))}
              />
              <div className="ogrenme-alt-satir">
                <button
                  type="button"
                  className="sil-buton"
                  onClick={() => kayitSil(kayit.id)}
                  aria-label="Kaydı sil"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Ogrenme
