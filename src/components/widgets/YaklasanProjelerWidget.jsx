import { useEffect, useState } from 'react'
import { api } from '../../utils/api'
import './widget-mini-liste.css'

function gunFarki(tarihStr) {
  const bugun = new Date()
  bugun.setHours(0, 0, 0, 0)
  const fark = Math.round((new Date(`${tarihStr}T00:00:00`) - bugun) / 86400000)
  if (fark < 0) return 'Süresi geçti'
  if (fark === 0) return 'Bugün'
  if (fark === 1) return 'Yarın'
  return `${fark} gün`
}

function YaklasanProjelerWidget() {
  const [projeler, setProjeler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    api
      .get('/api/projeler/yaklasanlar')
      .then(setProjeler)
      .catch(() => setProjeler([]))
      .finally(() => setYukleniyor(false))
  }, [])

  return (
    <div className="kutucuk">
      <p className="kutucuk-baslik">Yaklaşan Projeler</p>
      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : projeler.length === 0 ? (
        <p className="bos-mesaj">Yaklaşan son tarihli proje yok.</p>
      ) : (
        <ul className="mini-liste">
          {projeler.map((proje) => (
            <li key={proje.id}>
              <span className="mini-liste-ad">{proje.ad}</span>
              <span className="mini-liste-etiket">{gunFarki(proje.son_tarih)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default YaklasanProjelerWidget
