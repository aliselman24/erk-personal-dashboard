import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './Pomodoro.css'

const MODLAR = [
  { anahtar: 'odak', etiket: 'Odak', dakika: 25 },
  { anahtar: 'kisaMola', etiket: 'Kısa Mola', dakika: 5 },
  { anahtar: 'uzunMola', etiket: 'Uzun Mola', dakika: 15 },
]

const GUN_KISALTMALARI = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz']

function sonYediGun() {
  return Array.from({ length: 7 }, (_, indeks) => {
    const tarih = new Date()
    tarih.setDate(tarih.getDate() - (6 - indeks))
    return tarih.toISOString().slice(0, 10)
  })
}

function saniyeyiBicimlendir(saniye) {
  const dakika = Math.floor(saniye / 60)
  const kalanSaniye = saniye % 60
  return `${String(dakika).padStart(2, '0')}:${String(kalanSaniye).padStart(2, '0')}`
}

function PomodoroSayaci() {
  const [mod, setMod] = useState(MODLAR[0])
  const [kalanSaniye, setKalanSaniye] = useState(MODLAR[0].dakika * 60)
  const [calisiyor, setCalisiyor] = useState(false)
  const [ozelDakika, setOzelDakika] = useState(10)

  useEffect(() => {
    if (!calisiyor) return undefined
    if (kalanSaniye === 0) {
      setCalisiyor(false)
      return undefined
    }
    const zamanlayici = setInterval(() => {
      setKalanSaniye((onceki) => Math.max(0, onceki - 1))
    }, 1000)
    return () => clearInterval(zamanlayici)
  }, [calisiyor, kalanSaniye])

  function modDegistir(yeniMod) {
    setMod(yeniMod)
    setKalanSaniye(yeniMod.dakika * 60)
    setCalisiyor(false)
  }

  function ozelSureDegistir(dakika) {
    const guvenliDakika = Math.min(180, Math.max(1, dakika || 1))
    setOzelDakika(guvenliDakika)
    if (mod.anahtar === 'ozel' && !calisiyor) {
      setKalanSaniye(guvenliDakika * 60)
    }
  }

  function sifirla() {
    setKalanSaniye(mod.anahtar === 'ozel' ? ozelDakika * 60 : mod.dakika * 60)
    setCalisiyor(false)
  }

  return (
    <div className="kutucuk pomodoro-kutucugu">
      <div className="pomodoro-mod-secimi">
        {MODLAR.map((m) => (
          <button
            key={m.anahtar}
            type="button"
            className={m.anahtar === mod.anahtar ? 'aktif' : ''}
            onClick={() => modDegistir(m)}
          >
            {m.etiket}
          </button>
        ))}
        <button
          type="button"
          className={mod.anahtar === 'ozel' ? 'aktif' : ''}
          onClick={() => modDegistir({ anahtar: 'ozel', etiket: 'Özel', dakika: ozelDakika })}
        >
          Özel
        </button>
      </div>

      {mod.anahtar === 'ozel' && (
        <div className="pomodoro-ozel-sure">
          <input
            type="number"
            min={1}
            max={180}
            value={ozelDakika}
            onChange={(olay) => ozelSureDegistir(Number(olay.target.value))}
          />
          <span>dakika</span>
        </div>
      )}

      <div className="pomodoro-sayac">{saniyeyiBicimlendir(kalanSaniye)}</div>

      <div className="pomodoro-kontroller">
        <button type="button" className="baslat-buton" onClick={() => setCalisiyor((o) => !o)}>
          {calisiyor ? 'Duraklat' : kalanSaniye === 0 ? 'Yeniden Başlat' : 'Başlat'}
        </button>
        <button type="button" className="sifirla-buton" onClick={sifirla}>
          Sıfırla
        </button>
      </div>
    </div>
  )
}

function AliskanlikTakibi() {
  const [aliskanliklar, setAliskanliklar] = useState([])
  const [yeniAd, setYeniAd] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const gunler = sonYediGun()

  useEffect(() => {
    api
      .get('/api/aliskanliklar')
      .then(setAliskanliklar)
      .catch(() => setHata('Alışkanlıklar yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function aliskanlikEkle(olay) {
    olay.preventDefault()
    const ad = yeniAd.trim()
    if (!ad) return
    try {
      const yeni = await api.post('/api/aliskanliklar', { ad })
      setAliskanliklar((onceki) => [...onceki, yeni])
      setYeniAd('')
    } catch {
      setHata('Alışkanlık eklenemedi.')
    }
  }

  async function gunuIsaretle(aliskanlik, tarih) {
    try {
      const sonuc = await api.patch(`/api/aliskanliklar/${aliskanlik.id}/gun`, { tarih })
      setAliskanliklar((onceki) =>
        onceki.map((a) =>
          a.id === aliskanlik.id ? { ...a, tamamlanan_tarihler: sonuc.tamamlanan_tarihler } : a,
        ),
      )
    } catch {
      setHata('Güncellenemedi.')
    }
  }

  async function aliskanlikSil(id) {
    try {
      await api.delete(`/api/aliskanliklar/${id}`)
      setAliskanliklar((onceki) => onceki.filter((a) => a.id !== id))
    } catch {
      setHata('Silinemedi.')
    }
  }

  return (
    <div>
      <div className="sayfa-baslik-satiri">
        <h2>Alışkanlık Takibi</h2>
      </div>

      <form className="ekleme-formu" onSubmit={aliskanlikEkle}>
        <input
          value={yeniAd}
          onChange={(olay) => setYeniAd(olay.target.value)}
          placeholder="Yeni alışkanlık, örn: Su iç"
        />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : aliskanliklar.length === 0 ? (
        <p className="bos-mesaj">Henüz alışkanlık eklenmedi.</p>
      ) : (
        <ul className="ozel-liste">
          {aliskanliklar.map((aliskanlik) => (
            <li key={aliskanlik.id} className="aliskanlik-satiri">
              <span className="aliskanlik-adi">{aliskanlik.ad}</span>
              <div className="aliskanlik-gunler">
                {gunler.map((tarih, indeks) => (
                  <button
                    key={tarih}
                    type="button"
                    className={`gun-dugmesi ${aliskanlik.tamamlanan_tarihler.includes(tarih) ? 'dolu' : ''}`}
                    onClick={() => gunuIsaretle(aliskanlik, tarih)}
                    title={tarih}
                  >
                    {GUN_KISALTMALARI[(new Date(tarih).getDay() + 6) % 7] || GUN_KISALTMALARI[indeks]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="sil-buton"
                onClick={() => aliskanlikSil(aliskanlik.id)}
                aria-label="Alışkanlığı sil"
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

function Pomodoro() {
  return (
    <div className="pomodoro-sayfasi">
      <h1>Pomodoro</h1>
      <PomodoroSayaci />
      <AliskanlikTakibi />
    </div>
  )
}

export default Pomodoro
