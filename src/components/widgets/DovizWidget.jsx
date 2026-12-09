import { useEffect, useState } from 'react'
import './DovizWidget.css'

function DovizWidget() {
  const [durum, setDurum] = useState({
    yukleniyor: true,
    hata: false,
    usdTry: null,
    eurTry: null,
    gbpTry: null,
    altinGr: null,
    tarih: null,
  })

  useEffect(() => {
    let iptalEdildi = false

    // Backend'in çalıştığı adres (8000 portu)
    const BACKEND_URL = "http://127.0.0.1:8000";

    Promise.all([
      fetch('https://api.frankfurter.dev/v1/latest?from=USD&to=TRY').then((y) => y.json()),
      fetch('https://api.frankfurter.dev/v1/latest?from=EUR&to=TRY').then((y) => y.json()),
      fetch('https://api.frankfurter.dev/v1/latest?from=GBP&to=TRY').then((y) => y.json()),
      // Altın fiyatını kendi backend'imizden (CORS'a takılmamak için) çekiyoruz
      fetch('http://127.0.0.1:8000/api/altin').then((y) => y.json()).catch(() => ({ gram_altin: null }))
    ])
      .then(([usd, eur, gbp, altin]) => {
        if (!iptalEdildi) {
          setDurum({
            yukleniyor: false,
            hata: false,
            usdTry: usd.rates.TRY,
            eurTry: eur.rates.TRY,
            gbpTry: gbp.rates.TRY,
            altinGr: altin.gram_altin, // Backend'den gelen değer
            tarih: usd.date,
          })
        }
      })
      .catch(() => {
        if (!iptalEdildi) {
          setDurum((onceki) => ({ ...onceki, yukleniyor: false, hata: true }))
        }
      })

    return () => {
      iptalEdildi = true
    }
  }, [])

  return (
    <div className="kutucuk doviz-kutucugu">
      <p className="kutucuk-baslik">Piyasalar</p>

      {durum.yukleniyor && <p className="doviz-mesaj">Veriler güncelleniyor...</p>}
      {durum.hata && <p className="doviz-mesaj">Piyasa verileri alınamadı.</p>}

      {!durum.yukleniyor && !durum.hata && (
        <>
          <div className="doviz-grid">
            <div className="doviz-kart">
              <span className="doviz-birim">🇺🇸 USD</span>
              <span className="doviz-deger">{durum.usdTry?.toFixed(2)} ₺</span>
            </div>
            <div className="doviz-kart">
              <span className="doviz-birim">🇪🇺 EUR</span>
              <span className="doviz-deger">{durum.eurTry?.toFixed(2)} ₺</span>
            </div>
            <div className="doviz-kart">
              <span className="doviz-birim">🇬🇧 GBP</span>
              <span className="doviz-deger">{durum.gbpTry?.toFixed(2)} ₺</span>
            </div>
            <div className="doviz-kart">
              <span className="doviz-birim">🪙 Altın (Gr)</span>
              <span className="doviz-deger">
                {durum.altinGr ? `${durum.altinGr.toFixed(2)} ₺` : 'Yüklenemedi'}
              </span>
            </div>
          </div>
          <p className="doviz-tarih">Son Güncelleme: {durum.tarih}</p>
        </>
      )}
    </div>
  )
}

export default DovizWidget