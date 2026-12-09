import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './Projeler.css'

const DURUMLAR = ['Planlanıyor', 'Devam Ediyor', 'Tamamlandı']

function durumSinifi(durum) {
  if (durum === 'Devam Ediyor') return 'devam-ediyor'
  if (durum === 'Tamamlandı') return 'tamamlandi'
  return 'planlaniyor'
}

function siradakiDurum(durum) {
  const indeks = DURUMLAR.indexOf(durum)
  return DURUMLAR[(indeks + 1) % DURUMLAR.length]
}

function Projeler() {
  const [projeler, setProjeler] = useState([])
  const [ad, setAd] = useState('')
  const [aciklama, setAciklama] = useState('')
  const [sonTarih, setSonTarih] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/projeler')
      .then(setProjeler)
      .catch(() => setHata('Projeler yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function projeEkle(olay) {
    olay.preventDefault()
    const temizAd = ad.trim()
    if (!temizAd) return
    try {
      const yeni = await api.post('/api/projeler', {
        ad: temizAd,
        aciklama: aciklama.trim(),
        son_tarih: sonTarih || null,
      })
      setProjeler((onceki) => [yeni, ...onceki])
      setAd('')
      setAciklama('')
      setSonTarih('')
    } catch {
      setHata('Proje eklenemedi.')
    }
  }

  async function durumDegistir(proje) {
    const yeniDurum = siradakiDurum(proje.durum)
    try {
      await api.patch(`/api/projeler/${proje.id}`, { durum: yeniDurum })
      setProjeler((onceki) =>
        onceki.map((p) => (p.id === proje.id ? { ...p, durum: yeniDurum } : p)),
      )
    } catch {
      setHata('Durum güncellenemedi.')
    }
  }

  async function projeSil(id) {
    try {
      await api.delete(`/api/projeler/${id}`)
      setProjeler((onceki) => onceki.filter((proje) => proje.id !== id))
    } catch {
      setHata('Proje silinemedi.')
    }
  }

  return (
    <div className="projeler-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Projeler</h1>
        {projeler.length > 0 && <span className="ilerleme-etiketi">{projeler.length} proje</span>}
      </div>

      <form className="ekleme-formu proje-form" onSubmit={projeEkle}>
        <input value={ad} onChange={(olay) => setAd(olay.target.value)} placeholder="Proje adı" />
        <input
          value={aciklama}
          onChange={(olay) => setAciklama(olay.target.value)}
          placeholder="Kısa açıklama (opsiyonel)"
        />
        <input
          type="date"
          value={sonTarih}
          onChange={(olay) => setSonTarih(olay.target.value)}
          title="Son tarih (opsiyonel)"
        />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : projeler.length === 0 ? (
        <p className="bos-mesaj">Henüz proje eklenmedi.</p>
      ) : (
        <ul className="ozel-liste proje-listesi">
          {projeler.map((proje) => (
            <li key={proje.id}>
              <div className="proje-govde">
                <span className="proje-ad">{proje.ad}</span>
                {proje.aciklama && <span className="proje-aciklama">{proje.aciklama}</span>}
                {proje.son_tarih && (
                  <span className="proje-son-tarih">
                    Son tarih: {new Date(`${proje.son_tarih}T00:00:00`).toLocaleDateString('tr-TR')}
                  </span>
                )}
              </div>
              <div className="proje-yan">
                <button
                  type="button"
                  className={`durum-etiketi ${durumSinifi(proje.durum)}`}
                  onClick={() => durumDegistir(proje)}
                  title="Durumu değiştirmek için tıkla"
                >
                  {proje.durum}
                </button>
                <button
                  type="button"
                  className="sil-buton"
                  onClick={() => projeSil(proje.id)}
                  aria-label="Projeyi sil"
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

export default Projeler
