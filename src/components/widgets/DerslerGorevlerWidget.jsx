import { useEffect, useState } from 'react'
import { api } from '../../utils/api'
import './widget-mini-liste.css'

const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']

function bugununGunu() {
  return GUNLER[(new Date().getDay() + 6) % 7]
}

function DerslerGorevlerWidget() {
  const [dersler, setDersler] = useState([])
  const [gorevler, setGorevler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    const bugun = bugununGunu()
    Promise.all([api.get('/api/ders-programi'), api.get('/api/gorevler')])
      .then(([tumDersler, tumGorevler]) => {
        setDersler(tumDersler.filter((ders) => ders.gun === bugun))
        setGorevler(tumGorevler.filter((gorev) => !gorev.tamamlandi).slice(0, 4))
      })
      .catch(() => {})
      .finally(() => setYukleniyor(false))
  }, [])

  const ogeYok = dersler.length === 0 && gorevler.length === 0

  return (
    <div className="kutucuk">
      <p className="kutucuk-baslik">Bugün · Dersler ve Görevler</p>
      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : ogeYok ? (
        <p className="bos-mesaj">Bugün için ders veya görev yok.</p>
      ) : (
        <ul className="mini-liste">
          {dersler.map((ders) => (
            <li key={ders.id}>
              <span className="mini-liste-ad">{ders.ders}</span>
              <span className="mini-liste-etiket">{ders.baslangic}</span>
            </li>
          ))}
          {gorevler.map((gorev) => (
            <li key={gorev.id}>
              <span className="mini-liste-ad">{gorev.metin}</span>
              <span className="mini-liste-etiket">Görev</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default DerslerGorevlerWidget
