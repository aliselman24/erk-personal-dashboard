import { useState } from 'react'
import './GelistiriciAraclari.css'

function JsonAraci() {
  const [girdi, setGirdi] = useState('')
  const [sonuc, setSonuc] = useState('')
  const [hata, setHata] = useState('')

  function bicimlendir() {
    try {
      const ayristirildi = JSON.parse(girdi)
      setSonuc(JSON.stringify(ayristirildi, null, 2))
      setHata('')
    } catch (hataNesnesi) {
      setSonuc('')
      setHata(`Geçersiz JSON: ${hataNesnesi.message}`)
    }
  }

  return (
    <div className="kutucuk arac-kutucugu">
      <p className="kutucuk-baslik">JSON Biçimlendirici</p>
      <textarea
        rows={6}
        value={girdi}
        onChange={(olay) => setGirdi(olay.target.value)}
        placeholder='{"anahtar":"deger"}'
      />
      <button type="button" onClick={bicimlendir}>
        Biçimlendir
      </button>
      {hata && <p className="arac-hata">{hata}</p>}
      {sonuc && (
        <textarea className="arac-sonuc" rows={8} value={sonuc} readOnly />
      )}
    </div>
  )
}

function RegexAraci() {
  const [desen, setDesen] = useState('')
  const [bayraklar, setBayraklar] = useState('g')
  const [metin, setMetin] = useState('')
  const [eslesmeler, setEslesmeler] = useState(null)
  const [hata, setHata] = useState('')

  function test() {
    try {
      const ifade = new RegExp(desen, bayraklar)
      const sonuclar = [...metin.matchAll(ifade.global ? ifade : new RegExp(desen, `${bayraklar}g`))]
      setEslesmeler(sonuclar.map((e) => e[0]))
      setHata('')
    } catch (hataNesnesi) {
      setEslesmeler(null)
      setHata(`Geçersiz ifade: ${hataNesnesi.message}`)
    }
  }

  return (
    <div className="kutucuk arac-kutucugu">
      <p className="kutucuk-baslik">Regex Test Aracı</p>
      <div className="arac-satiri">
        <input value={desen} onChange={(olay) => setDesen(olay.target.value)} placeholder="Desen, örn: \d+" />
        <input
          value={bayraklar}
          onChange={(olay) => setBayraklar(olay.target.value)}
          placeholder="Bayraklar (g, i...)"
        />
      </div>
      <textarea
        rows={4}
        value={metin}
        onChange={(olay) => setMetin(olay.target.value)}
        placeholder="Test edilecek metin"
      />
      <button type="button" onClick={test}>
        Test Et
      </button>
      {hata && <p className="arac-hata">{hata}</p>}
      {eslesmeler && (
        <div className="eslesme-listesi">
          {eslesmeler.length === 0 ? (
            <span>Eşleşme bulunamadı</span>
          ) : (
            eslesmeler.map((e, indeks) => <span key={`${e}-${indeks}`}>{e}</span>)
          )}
        </div>
      )}
    </div>
  )
}

function base64Kodla(metin) {
  return btoa(unescape(encodeURIComponent(metin)))
}

function base64Coz(metin) {
  return decodeURIComponent(escape(atob(metin)))
}

function Base64Araci() {
  const [girdi, setGirdi] = useState('')
  const [sonuc, setSonuc] = useState('')
  const [hata, setHata] = useState('')

  function kodla() {
    try {
      setSonuc(base64Kodla(girdi))
      setHata('')
    } catch {
      setHata('Metin kodlanamadı.')
    }
  }

  function coz() {
    try {
      setSonuc(base64Coz(girdi))
      setHata('')
    } catch {
      setHata('Geçersiz Base64 metni.')
    }
  }

  return (
    <div className="kutucuk arac-kutucugu">
      <p className="kutucuk-baslik">Base64 Kodlayıcı / Çözücü</p>
      <textarea
        rows={4}
        value={girdi}
        onChange={(olay) => setGirdi(olay.target.value)}
        placeholder="Metin ya da Base64 yaz..."
      />
      <div className="arac-satiri">
        <button type="button" onClick={kodla}>
          Kodla
        </button>
        <button type="button" onClick={coz}>
          Çöz
        </button>
      </div>
      {hata && <p className="arac-hata">{hata}</p>}
      {sonuc && <textarea className="arac-sonuc" rows={4} value={sonuc} readOnly />}
    </div>
  )
}

function GelistiriciAraclari() {
  return (
    <div className="gelistirici-araclari-sayfasi">
      <h1>Geliştirici Araçları</h1>
      <div className="araclar-izgara">
        <JsonAraci />
        <RegexAraci />
        <Base64Araci />
      </div>
    </div>
  )
}

export default GelistiriciAraclari
