import { useEffect, useState } from 'react'
import './SaatWidget.css'

function selamlamaMetni(saat) {
  if (saat >= 5 && saat < 12) return 'Günaydın'
  if (saat >= 12 && saat < 18) return 'İyi günler'
  if (saat >= 18 && saat < 22) return 'İyi akşamlar'
  return 'İyi geceler'
}

function SaatWidget() {
  const [simdi, setSimdi] = useState(new Date())

  useEffect(() => {
    const zamanlayici = setInterval(() => setSimdi(new Date()), 1000)
    return () => clearInterval(zamanlayici)
  }, [])

  const saatMetni = simdi.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const tarihMetni = simdi.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="kutucuk saat-kutucugu">
      <p className="selamlama">{selamlamaMetni(simdi.getHours())}</p>
      <p className="saat">{saatMetni}</p>
      <p className="tarih">{tarihMetni}</p>
    </div>
  )
}

export default SaatWidget
