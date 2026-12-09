import { useEffect, useState } from 'react'
import '../styles/ortak-liste.css'
import './Haberler.css'

async function hackerNewsGetir() {
  const yanit = await fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=15')
  if (!yanit.ok) throw new Error('Hacker News alınamadı')
  const veri = await yanit.json()
  return veri.hits.map((oge) => ({
    id: oge.objectID,
    baslik: oge.title,
    url: oge.url || `https://news.ycombinator.com/item?id=${oge.objectID}`,
    meta: `${oge.points} puan · ${oge.num_comments} yorum · ${oge.author}`,
  }))
}

async function devToGetir() {
  const yanit = await fetch('https://dev.to/api/articles?top=7&per_page=15')
  if (!yanit.ok) throw new Error('dev.to alınamadı')
  const veri = await yanit.json()
  return veri.map((oge) => ({
    id: oge.id,
    baslik: oge.title,
    url: oge.url,
    meta: `${oge.public_reactions_count} beğeni · ${oge.comments_count} yorum · ${oge.user.name}`,
  }))
}

const KAYNAKLAR = {
  hackerNews: { etiket: 'Hacker News', getir: hackerNewsGetir },
  devTo: { etiket: 'dev.to', getir: devToGetir },
}

function Haberler() {
  const [kaynak, setKaynak] = useState('hackerNews')
  const [haberler, setHaberler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    let iptalEdildi = false
    setYukleniyor(true)
    setHata('')
    KAYNAKLAR[kaynak]
      .getir()
      .then((veri) => {
        if (!iptalEdildi) setHaberler(veri)
      })
      .catch(() => {
        if (!iptalEdildi) setHata('Haberler yüklenemedi.')
      })
      .finally(() => {
        if (!iptalEdildi) setYukleniyor(false)
      })
    return () => {
      iptalEdildi = true
    }
  }, [kaynak])

  return (
    <div className="haberler-sayfasi">
      <h1>Teknik Haberler</h1>

      <div className="haber-sekmeleri">
        {Object.entries(KAYNAKLAR).map(([anahtar, deger]) => (
          <button
            key={anahtar}
            type="button"
            className={anahtar === kaynak ? 'aktif' : ''}
            onClick={() => setKaynak(anahtar)}
          >
            {deger.etiket}
          </button>
        ))}
      </div>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : (
        <ul className="haber-listesi">
          {haberler.map((haber) => (
            <li key={haber.id}>
              <a className="haber-satiri" href={haber.url} target="_blank" rel="noreferrer noopener">
                <div className="haber-basligi">{haber.baslik}</div>
                <div className="haber-meta">{haber.meta}</div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Haberler
