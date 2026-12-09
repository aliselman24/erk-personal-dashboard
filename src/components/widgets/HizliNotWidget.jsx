import { useEffect, useRef, useState } from 'react'
import { api } from '../../utils/api'
import './HizliNotWidget.css'

function HizliNotWidget() {
  const [icerik, setIcerik] = useState('')
  const [durum, setDurum] = useState('')
  const zamanlayiciRef = useRef(null)

  useEffect(() => {
    api
      .get('/api/hizli-not')
      .then((veri) => setIcerik(veri.icerik))
      .catch(() => {})
  }, [])

  function degisti(olay) {
    const yeniIcerik = olay.target.value
    setIcerik(yeniIcerik)
    setDurum('')

    if (zamanlayiciRef.current) clearTimeout(zamanlayiciRef.current)
    zamanlayiciRef.current = setTimeout(() => {
      api
        .put('/api/hizli-not', { icerik: yeniIcerik })
        .then(() => {
          setDurum('Kaydedildi')
          setTimeout(() => setDurum(''), 1500)
        })
        .catch(() => setDurum('Kaydedilemedi'))
    }, 700)
  }

  return (
    // BURAYA DİKKAT: hizli-not-kutucugu class'ını ekledik
    <div className="kutucuk hizli-not-kutucugu"> 
      <p className="kutucuk-baslik">Hızlı Notlar</p>
      <textarea
        className="hizli-not-alani"
        value={icerik}
        onChange={degisti}
        placeholder="Aklına geleni yaz..."
      />
      <div className="hizli-not-durum">{durum}</div>
    </div>
  )
}

export default HizliNotWidget
