import { useEffect, useState } from 'react'
import '../styles/ortak-liste.css'
import './Github.css'

const DEPOLAMA_ANAHTARI = 'panom_github_kullanici'

const DIL_RENKLERI = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
}

function dilRengi(dil) {
  return DIL_RENKLERI[dil] || '#8a8f9a'
}

function olayMetni(olay) {
  const repo = olay.repo.name
  switch (olay.type) {
    case 'PushEvent':
      return `${olay.payload.commits?.length || 0} commit gönderdi → ${repo}`
    case 'IssuesEvent':
      return `Issue ${olay.payload.action === 'opened' ? 'açtı' : olay.payload.action} → ${repo}`
    case 'PullRequestEvent':
      return `PR ${olay.payload.action === 'opened' ? 'açtı' : olay.payload.action} → ${repo}`
    case 'CreateEvent':
      return `${olay.payload.ref_type} oluşturdu → ${repo}`
    case 'WatchEvent':
      return `Yıldızladı → ${repo}`
    case 'ForkEvent':
      return `Fork'ladı → ${repo}`
    default:
      return `Etkinlik → ${repo}`
  }
}

function Github() {
  const [kullaniciAdi, setKullaniciAdi] = useState(() => localStorage.getItem(DEPOLAMA_ANAHTARI) || '')
  const [girdi, setGirdi] = useState('')
  const [profil, setProfil] = useState(null)
  const [diller, setDiller] = useState([])
  const [olaylar, setOlaylar] = useState([])
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')

  useEffect(() => {
    if (!kullaniciAdi) return
    let iptalEdildi = false
    setYukleniyor(true)
    setHata('')

    Promise.all([
      fetch(`https://api.github.com/users/${kullaniciAdi}`).then((y) => {
        if (!y.ok) throw new Error('Kullanıcı bulunamadı')
        return y.json()
      }),
      fetch(`https://api.github.com/users/${kullaniciAdi}/repos?sort=updated&per_page=30`).then((y) =>
        y.ok ? y.json() : [],
      ),
      fetch(`https://api.github.com/users/${kullaniciAdi}/events/public?per_page=10`).then((y) =>
        y.ok ? y.json() : [],
      ),
    ])
      .then(([profilVerisi, repolar, olaylarVerisi]) => {
        if (iptalEdildi) return
        setProfil(profilVerisi)

        const sayaclar = {}
        repolar.forEach((repo) => {
          if (!repo.language) return
          sayaclar[repo.language] = (sayaclar[repo.language] || 0) + 1
        })
        const toplam = Object.values(sayaclar).reduce((a, b) => a + b, 0)
        const dilListesi = Object.entries(sayaclar)
          .map(([dil, sayi]) => ({ dil, yuzde: Math.round((sayi / toplam) * 100) }))
          .sort((a, b) => b.yuzde - a.yuzde)
          .slice(0, 6)
        setDiller(dilListesi)
        setOlaylar(olaylarVerisi.slice(0, 8))
      })
      .catch(() => {
        if (!iptalEdildi) setHata('GitHub verisi alınamadı. Kullanıcı adını kontrol et.')
      })
      .finally(() => {
        if (!iptalEdildi) setYukleniyor(false)
      })

    return () => {
      iptalEdildi = true
    }
  }, [kullaniciAdi])

  function kaydet(olay) {
    olay.preventDefault()
    const temiz = girdi.trim()
    if (!temiz) return
    localStorage.setItem(DEPOLAMA_ANAHTARI, temiz)
    setKullaniciAdi(temiz)
  }

  function degistir() {
    localStorage.removeItem(DEPOLAMA_ANAHTARI)
    setKullaniciAdi('')
    setProfil(null)
    setDiller([])
    setOlaylar([])
    setGirdi('')
  }

  if (!kullaniciAdi) {
    return (
      <div className="github-sayfasi">
        <h1>GitHub Paneli</h1>
        <p className="anasayfa-ipucu">Herkese açık GitHub verilerini görmek için kullanıcı adını gir.</p>
        <form className="ekleme-formu github-ayar-formu" onSubmit={kaydet}>
          <input
            value={girdi}
            onChange={(olay) => setGirdi(olay.target.value)}
            placeholder="GitHub kullanıcı adı"
            autoFocus
          />
          <button type="submit">Kaydet</button>
        </form>
      </div>
    )
  }

  return (
    <div className="github-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>GitHub Paneli</h1>
        <button type="button" className="github-degistir-buton" onClick={degistir}>
          Kullanıcı değiştir
        </button>
      </div>

      {hata && <p className="hata-mesaji">{hata}</p>}
      {yukleniyor && <p className="bos-mesaj">Yükleniyor...</p>}

      {profil && (
        <div className="github-profil">
          <img className="github-avatar" src={profil.avatar_url} alt={profil.login} />
          <div>
            <div className="github-profil-ad">{profil.name || profil.login}</div>
            <div className="github-profil-alt">@{profil.login}</div>
            <div className="github-istatistikler">
              <span>
                <strong>{profil.public_repos}</strong> repo
              </span>
              <span>
                <strong>{profil.followers}</strong> takipçi
              </span>
              <span>
                <strong>{profil.following}</strong> takip
              </span>
            </div>
          </div>
        </div>
      )}

      {profil && (
        <div className="github-izgara">
          <div className="kutucuk">
            <p className="kutucuk-baslik">Dil Dağılımı</p>
            {diller.length === 0 ? (
              <p className="bos-mesaj">Veri yok</p>
            ) : (
              diller.map((d) => (
                <div key={d.dil} className="dil-satiri">
                  <span className="dil-noktasi" style={{ background: dilRengi(d.dil) }} />
                  <span className="dil-adi">{d.dil}</span>
                  <div className="dil-cubugu-dis">
                    <div
                      className="dil-cubugu-ic"
                      style={{ width: `${d.yuzde}%`, background: dilRengi(d.dil) }}
                    />
                  </div>
                  <span className="dil-yuzde">%{d.yuzde}</span>
                </div>
              ))
            )}
          </div>

          <div className="kutucuk">
            <p className="kutucuk-baslik">Son Etkinlik</p>
            {olaylar.length === 0 ? (
              <p className="bos-mesaj">Etkinlik yok</p>
            ) : (
              <ul className="aktivite-listesi">
                {olaylar.map((olay) => (
                  <li key={olay.id}>{olayMetni(olay)}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Github
