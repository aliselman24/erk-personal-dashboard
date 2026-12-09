import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './DersProgrami.css'

const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']

function teslimDurumu(tarihStr) {
  const bugun = new Date()
  bugun.setHours(0, 0, 0, 0)
  const tarih = new Date(`${tarihStr}T00:00:00`)
  const farkGun = Math.round((tarih - bugun) / 86400000)
  if (farkGun < 0) return { metin: 'Süresi geçti', sinif: 'gecti' }
  if (farkGun === 0) return { metin: 'Bugün son gün', sinif: 'yakin' }
  if (farkGun === 1) return { metin: 'Yarın son gün', sinif: 'yakin' }
  if (farkGun <= 3) return { metin: `${farkGun} gün kaldı`, sinif: 'yakin' }
  return { metin: `${farkGun} gün kaldı`, sinif: 'normal' }
}

function HaftalikProgram() {
  const [dersler, setDersler] = useState([])
  const [ders, setDers] = useState('')
  const [gun, setGun] = useState(GUNLER[0])
  const [baslangic, setBaslangic] = useState('')
  const [bitis, setBitis] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/ders-programi')
      .then(setDersler)
      .catch(() => setHata('Ders programı yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function dersEkle(olay) {
    olay.preventDefault()
    if (!ders.trim() || !baslangic || !bitis) return
    try {
      const yeni = await api.post('/api/ders-programi', {
        ders: ders.trim(),
        gun,
        baslangic,
        bitis,
      })
      setDersler((onceki) =>
        [...onceki, yeni].sort(
          (a, b) => GUNLER.indexOf(a.gun) - GUNLER.indexOf(b.gun) || a.baslangic.localeCompare(b.baslangic),
        ),
      )
      setDers('')
      setBaslangic('')
      setBitis('')
    } catch {
      setHata('Ders eklenemedi.')
    }
  }

  async function dersSil(id) {
    try {
      await api.delete(`/api/ders-programi/${id}`)
      setDersler((onceki) => onceki.filter((d) => d.id !== id))
    } catch {
      setHata('Ders silinemedi.')
    }
  }

  return (
    <div>
      <h1>Ders Programı</h1>

      <form className="ekleme-formu ders-form" onSubmit={dersEkle}>
        <input value={ders} onChange={(olay) => setDers(olay.target.value)} placeholder="Ders adı" />
        <select value={gun} onChange={(olay) => setGun(olay.target.value)}>
          {GUNLER.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <input type="time" value={baslangic} onChange={(olay) => setBaslangic(olay.target.value)} />
        <input type="time" value={bitis} onChange={(olay) => setBitis(olay.target.value)} />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : dersler.length === 0 ? (
        <p className="bos-mesaj">Henüz ders eklenmedi.</p>
      ) : (
        <ul className="ozel-liste">
          {dersler.map((d) => (
            <li key={d.id}>
              <div className="ders-satiri">
                <span className="ders-gun">{d.gun}</span>
                <span className="ders-saat">
                  {d.baslangic}–{d.bitis}
                </span>
                <span className="ders-adi">{d.ders}</span>
              </div>
              <button type="button" className="sil-buton" onClick={() => dersSil(d.id)} aria-label="Dersi sil">
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function TeslimGeriSayimi() {
  const [teslimler, setTeslimler] = useState([])
  const [baslik, setBaslik] = useState('')
  const [tarih, setTarih] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/ders-programi/teslimler')
      .then(setTeslimler)
      .catch(() => setHata('Teslimler yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  async function teslimEkle(olay) {
    olay.preventDefault()
    if (!baslik.trim() || !tarih) return
    try {
      const yeni = await api.post('/api/ders-programi/teslimler', { baslik: baslik.trim(), tarih })
      setTeslimler((onceki) => [...onceki, yeni].sort((a, b) => a.tarih.localeCompare(b.tarih)))
      setBaslik('')
      setTarih('')
    } catch {
      setHata('Teslim eklenemedi.')
    }
  }

  async function teslimSil(id) {
    try {
      await api.delete(`/api/ders-programi/teslimler/${id}`)
      setTeslimler((onceki) => onceki.filter((t) => t.id !== id))
    } catch {
      setHata('Teslim silinemedi.')
    }
  }

  return (
    <div>
      <h2 className="bolum-baslik">Teslim Geri Sayımı</h2>

      <form className="ekleme-formu" onSubmit={teslimEkle}>
        <input value={baslik} onChange={(olay) => setBaslik(olay.target.value)} placeholder="Ödev / sınav başlığı" />
        <input type="date" value={tarih} onChange={(olay) => setTarih(olay.target.value)} />
        <button type="submit">Ekle</button>
      </form>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : teslimler.length === 0 ? (
        <p className="bos-mesaj">Henüz teslim eklenmedi.</p>
      ) : (
        <ul className="ozel-liste">
          {teslimler.map((teslim) => {
            const durum = teslimDurumu(teslim.tarih)
            return (
              <li key={teslim.id}>
                <div className="teslim-govde">
                  <span className="teslim-baslik">{teslim.baslik}</span>
                  <span className={`teslim-geri-sayim ${durum.sinif}`}>{durum.metin}</span>
                </div>
                <button
                  type="button"
                  className="sil-buton"
                  onClick={() => teslimSil(teslim.id)}
                  aria-label="Teslimi sil"
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function DersProgrami() {
  return (
    <div className="ders-programi-sayfasi">
      <HaftalikProgram />
      <TeslimGeriSayimi />
    </div>
  )
}

export default DersProgrami
