import { useEffect, useState } from 'react'
import { api } from '../../utils/api'
import './widget-mini-liste.css'

function ZihinHavuzuWidget() {
  const [notlar, setNotlar] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    api.get('/api/notlar')
      .then(veri => setNotlar(veri.slice(0, 4))) // Sadece en taze 4 fikri al
      .catch(() => {})
      .finally(() => setYukleniyor(false))
  }, [])

  return (
    <div className="kutucuk">
      <p className="kutucuk-baslik">Zihin Havuzu</p>
      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : notlar.length === 0 ? (
        <p className="bos-mesaj">Havuz tertemiz. Fikirlerini dök!</p>
      ) : (
        <ul className="mini-liste">
          {notlar.map((not) => (
            <li key={not.id}>
              <span className="mini-liste-ad">{not.metin}</span>
              <span className="mini-liste-etiket">
                {new Date(not.tarih).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ZihinHavuzuWidget