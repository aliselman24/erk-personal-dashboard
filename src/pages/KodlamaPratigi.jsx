import { useEffect, useState } from 'react'
import '../styles/ortak-liste.css'
import './KodlamaPratigi.css'

const DEPOLAMA_ANAHTARI = 'panom_codeforces_kullanici'

function KodlamaPratigi() {
  const [handle, setHandle] = useState(() => localStorage.getItem(DEPOLAMA_ANAHTARI) || '')
  const [girdi, setGirdi] = useState('')
  const [profil, setProfil] = useState(null)
  const [cozulenSayisi, setCozulenSayisi] = useState(0)
  const [gonderiler, setGonderiler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')

  useEffect(() => {
    if (!handle) return
    let iptalEdildi = false
    setYukleniyor(true)
    setHata('')

    Promise.all([
      fetch(`https://codeforces.com/api/user.info?handles=${handle}`).then((y) => y.json()),
      fetch(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=50`).then((y) =>
        y.json(),
      ),
    ])
      .then(([bilgiYaniti, durumYaniti]) => {
        if (iptalEdildi) return
        if (bilgiYaniti.status !== 'OK') throw new Error('Kullanıcı bulunamadı')
        setProfil(bilgiYaniti.result[0])

        const gonderilerListesi = durumYaniti.status === 'OK' ? durumYaniti.result : []
        const cozulenSet = new Set(
          gonderilerListesi
            .filter((g) => g.verdict === 'OK')
            .map((g) => `${g.problem.contestId}-${g.problem.index}`),
        )
        setCozulenSayisi(cozulenSet.size)
        setGonderiler(gonderilerListesi.slice(0, 10))
      })
      .catch(() => {
        if (!iptalEdildi) setHata('Codeforces verisi alınamadı. Kullanıcı adını kontrol et.')
      })
      .finally(() => {
        if (!iptalEdildi) setYukleniyor(false)
      })

    return () => {
      iptalEdildi = true
    }
  }, [handle])

  function kaydet(olay) {
    olay.preventDefault()
    const temiz = girdi.trim()
    if (!temiz) return
    localStorage.setItem(DEPOLAMA_ANAHTARI, temiz)
    setHandle(temiz)
  }

  function degistir() {
    localStorage.removeItem(DEPOLAMA_ANAHTARI)
    setHandle('')
    setProfil(null)
    setGonderiler([])
    setGirdi('')
  }

  if (!handle) {
    return (
      <div className="kodlama-pratigi-sayfasi">
        <h1>Kodlama Pratiği</h1>
        <p className="anasayfa-ipucu">
          Codeforces kullanıcı adını (handle) gir; LeetCode herkese açık bir API sunmadığı için
          şimdilik yalnızca Codeforces destekleniyor.
        </p>
        <form className="ekleme-formu github-ayar-formu" onSubmit={kaydet}>
          <input
            value={girdi}
            onChange={(olay) => setGirdi(olay.target.value)}
            placeholder="Codeforces kullanıcı adı"
            autoFocus
          />
          <button type="submit">Kaydet</button>
        </form>
      </div>
    )
  }

  return (
    <div className="kodlama-pratigi-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Kodlama Pratiği</h1>
        <button type="button" className="github-degistir-buton" onClick={degistir}>
          Kullanıcı değiştir
        </button>
      </div>

      {hata && <p className="hata-mesaji">{hata}</p>}
      {yukleniyor && <p className="bos-mesaj">Yükleniyor...</p>}

      {profil && (
        <div className="kutucuk">
          <div className="cf-profil">
            <div>
              <div className="cf-rating">{profil.rating ?? '—'}</div>
              <div className="cf-rank">{profil.rank || 'Derecesiz'}</div>
            </div>
            <div className="cf-istatistikler">
              <span>
                <strong>{cozulenSayisi}</strong>çözülen (son 50)
              </span>
              <span>
                <strong>{profil.maxRating ?? '—'}</strong>en yüksek
              </span>
            </div>
          </div>
        </div>
      )}

      {gonderiler.length > 0 && (
        <div className="kutucuk" style={{ marginTop: '1.1rem' }}>
          <p className="kutucuk-baslik">Son Gönderiler</p>
          <ul className="gonderi-listesi">
            {gonderiler.map((g) => (
              <li key={g.id}>
                <span>
                  {g.problem.name} ({g.problem.rating || '?'})
                </span>
                <span className={`gonderi-durum ${g.verdict === 'OK' ? 'basarili' : 'basarisiz'}`}>
                  {g.verdict === 'OK' ? 'Kabul Edildi' : g.verdict}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default KodlamaPratigi
