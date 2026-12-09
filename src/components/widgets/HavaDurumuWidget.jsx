import { useEffect, useState } from 'react'
import { havaKoduAcikla } from '../../utils/havaKodlari'
import './HavaDurumuWidget.css'

const VARSAYILAN_KONUM = { lat: 41.0082, lon: 28.9784, ad: 'İstanbul' }

function HavaDurumuWidget() {
  const [durum, setDurum] = useState({
    yukleniyor: true,
    hata: false,
    veri: null,
    konumAdi: VARSAYILAN_KONUM.ad,
  })

  useEffect(() => {
    let iptalEdildi = false

    function havayiGetir(lat, lon, konumAdi) {
      fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`,
      )
        .then((yanit) => {
          if (!yanit.ok) throw new Error('İstek başarısız')
          return yanit.json()
        })
        .then((veri) => {
          if (!iptalEdildi) {
            setDurum({ yukleniyor: false, hata: false, veri: veri.current, konumAdi })
          }
        })
        .catch(() => {
          if (!iptalEdildi) {
            setDurum((onceki) => ({ ...onceki, yukleniyor: false, hata: true }))
          }
        })
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (konum) => havayiGetir(konum.coords.latitude, konum.coords.longitude, 'Konumun'),
        () => havayiGetir(VARSAYILAN_KONUM.lat, VARSAYILAN_KONUM.lon, VARSAYILAN_KONUM.ad),
        { timeout: 5000 },
      )
    } else {
      havayiGetir(VARSAYILAN_KONUM.lat, VARSAYILAN_KONUM.lon, VARSAYILAN_KONUM.ad)
    }

    return () => {
      iptalEdildi = true
    }
  }, [])

  const bilgi = durum.veri ? havaKoduAcikla(durum.veri.weather_code) : null

  return (
    <div className="kutucuk hava-kutucugu">
      <p className="kutucuk-baslik">Hava Durumu · {durum.konumAdi}</p>

      {durum.yukleniyor && <p className="hava-mesaj">Yükleniyor...</p>}
      {durum.hata && <p className="hava-mesaj">Hava durumu alınamadı.</p>}

      {bilgi && (
        <>
          <div className="hava-ana">
            <span className="hava-emoji">{bilgi.emoji}</span>
            <span className="hava-sicaklik">{Math.round(durum.veri.temperature_2m)}°</span>
          </div>
          <p className="hava-aciklama">{bilgi.metin}</p>
          <p className="hava-ruzgar">Rüzgar {Math.round(durum.veri.wind_speed_10m)} km/s</p>
        </>
      )}
    </div>
  )
}

export default HavaDurumuWidget
