import { useState, useEffect } from 'react'
import './MiniTakvimWidget.css'

function MiniTakvimWidget() {
  const [ayDetayi, setAyDetayi] = useState([])
  const [bosluklar, setBosluklar] = useState([])

  useEffect(() => {
    const bugun = new Date()
    const yil = bugun.getFullYear()
    const ay = bugun.getMonth()

    const ilkGun = new Date(yil, ay, 1).getDay() // 0: Pazar, 1: Pzt
    const gunSayisi = new Date(yil, ay + 1, 0).getDate()

    // Pazartesiyi haftanın başı (0) yapmak için ufak bir ayar
    const bosGunSayisi = ilkGun === 0 ? 6 : ilkGun - 1

    setBosluklar(Array.from({ length: bosGunSayisi }))
    setAyDetayi(Array.from({ length: gunSayisi }, (_, i) => i + 1))
  }, [])

  // Gerçek veriyi bağlayana kadar temsili renkli noktalar
  const etkinlikler = {
    24: ['mavi'],   // Etkinlik
    25: ['sari'],   // Proje
    26: ['yesil', 'kirmizi'], // Ders ve Teslim
  }

  return (
    <div className="kutucuk mini-takvim-kutucugu">
      <div className="mini-takvim-baslik">
        {new Date().toLocaleString('tr-TR', { month: 'long', year: 'numeric' })}
      </div>
      <div className="mini-takvim-grid">
        {['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(g => (
          <div key={g} className="mini-takvim-gun-isim">{g}</div>
        ))}
        
        {bosluklar.map((_, i) => <div key={`bos-${i}`} className="mini-takvim-hucre bos"></div>)}
        
        {ayDetayi.map(gun => {
          const bugunMu = gun === new Date().getDate()
          return (
            <div key={gun} className={`mini-takvim-hucre ${bugunMu ? 'bugun' : ''}`}>
              <span className="gun-sayi">{gun}</span>
              <div className="nokta-konteyner">
                {etkinlikler[gun]?.map((renk, i) => (
                  <div key={i} className={`nokta nokta-${renk}`}></div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MiniTakvimWidget