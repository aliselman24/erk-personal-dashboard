import { useEffect, useMemo, useState } from 'react'
import { api } from '../utils/api'
import { tokenAl } from '../utils/kimlikDogrulama'
import '../styles/ortak-liste.css'
import './Mail.css'
import './Takvim.css'

const GUN_BASLIKLARI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const GUN_ADLARI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']

function tarihAnahtari(tarih) {
  return `${tarih.getFullYear()}-${String(tarih.getMonth() + 1).padStart(2, '0')}-${String(
    tarih.getDate(),
  ).padStart(2, '0')}`
}

function ayGunleriniOlustur(gorunenAy) {
  const yil = gorunenAy.getFullYear()
  const ayIndeksi = gorunenAy.getMonth()
  const ayinIlkGunu = new Date(yil, ayIndeksi, 1)
  const baslangicBosluk = (ayinIlkGunu.getDay() + 6) % 7

  const gunler = []
  for (let i = -baslangicBosluk; i < 42 - baslangicBosluk; i++) {
    const tarih = new Date(yil, ayIndeksi, 1 + i)
    gunler.push({ tarih, buAyda: tarih.getMonth() === ayIndeksi })
  }
  return gunler
}

function Takvim() {
  const [gorunenAy, setGorunenAy] = useState(() => {
    const bugun = new Date()
    return new Date(bugun.getFullYear(), bugun.getMonth(), 1)
  })
  const [googleBagli, setGoogleBagli] = useState(null)
  const [etkinlikler, setEtkinlikler] = useState([])
  const [teslimler, setTeslimler] = useState([])
  const [projeler, setProjeler] = useState([])
  const [dersProgrami, setDersProgrami] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [seciliGun, setSeciliGun] = useState(null)
  const [yeniBaslik, setYeniBaslik] = useState('')
  const [yeniSaat, setYeniSaat] = useState('')

  const gunler = useMemo(() => ayGunleriniOlustur(gorunenAy), [gorunenAy])

  useEffect(() => {
    Promise.all([
      api.get('/api/ders-programi/teslimler'),
      api.get('/api/projeler'),
      api.get('/api/ders-programi'),
    ])
      .then(([teslimVerisi, projeVerisi, dersVerisi]) => {
        setTeslimler(teslimVerisi)
        setProjeler(projeVerisi.filter((proje) => proje.son_tarih))
        setDersProgrami(dersVerisi)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    api
      .get('/api/mail/baglanti-durumu')
      .then((durum) => setGoogleBagli(durum.bagli))
      .catch(() => setGoogleBagli(false))
  }, [])

  useEffect(() => {
    if (googleBagli === null) return
    setYukleniyor(true)
    setHata('')

    if (googleBagli) {
      const baslangic = tarihAnahtari(gunler[0].tarih)
      const bitis = tarihAnahtari(gunler[41].tarih)
      api
        .get(`/api/google-takvim/etkinlikler?baslangic=${baslangic}&bitis=${bitis}`)
        .then(setEtkinlikler)
        .catch(() => setHata('Google Takvim etkinlikleri alınamadı.'))
        .finally(() => setYukleniyor(false))
    } else {
      api
        .get('/api/etkinlikler')
        .then((veri) => setEtkinlikler(veri.map((e) => ({ ...e, kaynak: 'yerel' }))))
        .catch(() => setHata('Etkinlikler yüklenemedi.'))
        .finally(() => setYukleniyor(false))
    }
  }, [googleBagli, gunler])

  const etkinlikHaritasi = useMemo(() => {
    const harita = {}
    function ekle(tarih, oge) {
      if (!tarih) return
      if (!harita[tarih]) harita[tarih] = []
      harita[tarih].push(oge)
    }

    for (const e of etkinlikler) {
      ekle(e.tarih, { id: e.id, baslik: e.baslik, saat: e.saat, kaynak: e.kaynak })
    }
    for (const t of teslimler) {
      ekle(t.tarih, { id: `teslim-${t.id}`, baslik: `Teslim: ${t.baslik}`, saat: null, kaynak: 'teslim' })
    }
    for (const p of projeler) {
      ekle(p.son_tarih, { id: `proje-${p.id}`, baslik: `Proje: ${p.ad}`, saat: null, kaynak: 'proje' })
    }
    for (const gun of gunler) {
      const gunAdi = GUN_ADLARI[gun.tarih.getDay()]
      const anahtar = tarihAnahtari(gun.tarih)
      for (const ders of dersProgrami.filter((d) => d.gun === gunAdi)) {
        ekle(anahtar, { id: `ders-${ders.id}-${anahtar}`, baslik: ders.ders, saat: ders.baslangic, kaynak: 'ders' })
      }
    }
    return harita
  }, [etkinlikler, teslimler, projeler, dersProgrami, gunler])

  const bugunAnahtari = tarihAnahtari(new Date())

  function ayDegistir(fark) {
    setGorunenAy((onceki) => new Date(onceki.getFullYear(), onceki.getMonth() + fark, 1))
  }

  function buguneGit() {
    const bugun = new Date()
    setGorunenAy(new Date(bugun.getFullYear(), bugun.getMonth(), 1))
    setSeciliGun(tarihAnahtari(bugun))
  }

  function googleyeBaglan() {
    window.location.href = `http://localhost:8000/api/mail/baglan?token=${tokenAl()}`
  }

  async function etkinlikEkle(olay) {
    olay.preventDefault()
    const temizBaslik = yeniBaslik.trim()
    if (!temizBaslik || !seciliGun) return
    try {
      const yol = googleBagli ? '/api/google-takvim/etkinlikler' : '/api/etkinlikler'
      const yeni = await api.post(yol, {
        baslik: temizBaslik,
        tarih: seciliGun,
        saat: yeniSaat || null,
      })
      setEtkinlikler((onceki) => [...onceki, { ...yeni, kaynak: googleBagli ? 'google' : 'yerel' }])
      setYeniBaslik('')
      setYeniSaat('')
    } catch {
      setHata('Etkinlik eklenemedi.')
    }
  }

  async function etkinlikSil(oge) {
    try {
      const yol = oge.kaynak === 'google' ? `/api/google-takvim/etkinlikler/${oge.id}` : `/api/etkinlikler/${oge.id}`
      await api.delete(yol)
      setEtkinlikler((onceki) => onceki.filter((etkinlik) => etkinlik.id !== oge.id))
    } catch {
      setHata('Etkinlik silinemedi.')
    }
  }

  const seciliGunOgeleri = seciliGun
    ? (etkinlikHaritasi[seciliGun] || [])
        .slice()
        .sort((a, b) => (a.saat || '99:99').localeCompare(b.saat || '99:99'))
    : []

  return (
    <div className="takvim-sayfasi">
      <div className="takvim-baslik-satiri">
        <h1>Takvim</h1>
        <div className="ay-gezinme">
          <button type="button" className="ay-gezinme-buton" onClick={() => ayDegistir(-1)} aria-label="Önceki ay">
            ‹
          </button>
          <span className="ay-baslik">
            {gorunenAy.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
          </span>
          <button type="button" className="ay-gezinme-buton" onClick={() => ayDegistir(1)} aria-label="Sonraki ay">
            ›
          </button>
          <button type="button" className="bugune-git-buton" onClick={buguneGit}>
            Bugün
          </button>
        </div>
      </div>

      {googleBagli === false && (
        <div className="kutucuk mail-baglan-kutu" style={{ marginBottom: '1.3rem' }}>
          <p>
            Google Takvim'ini bağlarsan buradaki etkinlikler doğrudan senin Google Takvim'inle
            senkronize olur; başka bir cihaz/uygulamadan eklediklerin de burada görünür.
          </p>
          <button type="button" className="mail-baglan-buton" onClick={googleyeBaglan}>
            Google Takvim'i Bağla
          </button>
        </div>
      )}

      {hata && <p className="hata-mesaji">{hata}</p>}

      <div className="takvim-lejant">
        <span>
          <i style={{ background: 'var(--accent)' }} /> Etkinlik
        </span>
        <span>
          <i style={{ background: 'var(--danger)' }} /> Teslim
        </span>
        <span>
          <i style={{ background: '#eab308' }} /> Proje
        </span>
        <span>
          <i style={{ background: '#22c55e' }} /> Ders
        </span>
      </div>

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : (
        <div className="takvim-izgara">
          {GUN_BASLIKLARI.map((gun) => (
            <div key={gun} className="takvim-gun-basligi">
              {gun}
            </div>
          ))}
          {gunler.map(({ tarih, buAyda }) => {
            const anahtar = tarihAnahtari(tarih)
            const gununOgeleri = etkinlikHaritasi[anahtar] || []
            const gosterilecekler = gununOgeleri.slice(0, 2)
            const fazlaSayisi = gununOgeleri.length - gosterilecekler.length

            return (
              <div
                key={anahtar}
                className={`takvim-gun-hucresi ${buAyda ? '' : 'disi-ay'} ${
                  anahtar === bugunAnahtari ? 'bugun' : ''
                } ${anahtar === seciliGun ? 'secili' : ''}`}
                onClick={() => setSeciliGun(anahtar)}
              >
                <span className="takvim-gun-numarasi">{tarih.getDate()}</span>
                {gosterilecekler.map((oge) => (
                  <span key={oge.id} className={`takvim-etkinlik-yongesi kaynak-${oge.kaynak}`}>
                    {oge.saat ? `${oge.saat} ` : ''}
                    {oge.baslik}
                  </span>
                ))}
                {fazlaSayisi > 0 && <span className="takvim-fazla-etiket">+{fazlaSayisi} daha</span>}
              </div>
            )
          })}
        </div>
      )}

      {seciliGun && (
        <div className="kutucuk gun-detay-paneli">
          <div className="gun-detay-baslik">
            <h2>
              {new Date(`${seciliGun}T00:00:00`).toLocaleDateString('tr-TR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </h2>
            <button type="button" className="gun-detay-kapat" onClick={() => setSeciliGun(null)}>
              Kapat
            </button>
          </div>

          <form className="ekleme-formu gun-form" onSubmit={etkinlikEkle}>
            <input
              value={yeniBaslik}
              onChange={(olay) => setYeniBaslik(olay.target.value)}
              placeholder="Etkinlik başlığı"
              autoFocus
            />
            <input type="time" value={yeniSaat} onChange={(olay) => setYeniSaat(olay.target.value)} />
            <button type="submit">Ekle</button>
          </form>

          {seciliGunOgeleri.length === 0 ? (
            <p className="bos-mesaj">Bu gün için bir şey yok.</p>
          ) : (
            <ul className="ozel-liste">
              {seciliGunOgeleri.map((oge) => (
                <li key={oge.id}>
                  <div className="gun-etkinlik-satiri">
                    <span className="gun-etkinlik-saat">{oge.saat || ''}</span>
                    <span className="gun-etkinlik-baslik">{oge.baslik}</span>
                  </div>
                  {(oge.kaynak === 'google' || oge.kaynak === 'yerel') && (
                    <button
                      type="button"
                      className="sil-buton"
                      onClick={() => etkinlikSil(oge)}
                      aria-label="Etkinliği sil"
                    >
                      ✕
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default Takvim
