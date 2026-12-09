import { useEffect, useState } from 'react'
import { api } from '../../utils/api'
import './GununOzetiWidget.css'

function GununOzetiWidget() {
  const [ozet, setOzet] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState(false)

  useEffect(() => {
    function ozetiGetir(lat, lon) {
      const parametreler = lat && lon ? `?lat=${lat}&lon=${lon}` : ''
      api
        .get(`/api/gunun-ozeti${parametreler}`)
        .then((veri) => setOzet(veri.ozet))
        .catch(() => setHata(true))
        .finally(() => setYukleniyor(false))
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (konum) => ozetiGetir(konum.coords.latitude, konum.coords.longitude),
        () => ozetiGetir(null, null),
        { timeout: 5000 },
      )
    } else {
      ozetiGetir(null, null)
    }
  }, [])

  return (
    <div className="kutucuk gunun-ozeti-kutucugu">
      <p className="kutucuk-baslik">Günün Özeti</p>
      {yukleniyor && <p className="gunun-ozeti-metni mesaj">Hazırlanıyor...</p>}
      {!yukleniyor && hata && (
        <p className="gunun-ozeti-metni mesaj">Günün özeti şu an hazırlanamadı.</p>
      )}
      {!yukleniyor && !hata && <p className="gunun-ozeti-metni">{ozet}</p>}
    </div>
  )
}

export default GununOzetiWidget
