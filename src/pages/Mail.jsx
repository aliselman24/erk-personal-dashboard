import { useEffect, useState } from 'react'
import MailDetayPaneli from '../components/MailDetayPaneli'
import { api } from '../utils/api'
import { tokenAl } from '../utils/kimlikDogrulama'
import '../styles/ortak-liste.css'
import './Mail.css'

function Mail() {
  const [bagli, setBagli] = useState(null)
  const [mailler, setMailler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [seciliMail, setSeciliMail] = useState(null)

  useEffect(() => {
    const parametreler = new URLSearchParams(window.location.search)
    if (parametreler.get('hata')) {
      setHata('Gmail bağlantısı kurulamadı, tekrar dene.')
    }

    api
      .get('/api/mail/baglanti-durumu')
      .then((durum) => {
        setBagli(durum.bagli)
        if (durum.bagli) {
          return api.get('/api/mail/son-mailler').then(setMailler)
        }
        return null
      })
      .catch(() => setHata('Mail durumu alınamadı.'))
      .finally(() => setYukleniyor(false))
  }, [])

  function baglan() {
    window.location.href = `http://localhost:8000/api/mail/baglan?token=${tokenAl()}`
  }

  async function baglantiyiKes() {
    try {
      await api.delete('/api/mail/baglanti')
      setBagli(false)
      setMailler([])
    } catch {
      setHata('Bağlantı kesilemedi.')
    }
  }

  if (yukleniyor) {
    return (
      <div className="mail-sayfasi">
        <h1>Mail</h1>
        <p className="bos-mesaj">Yükleniyor...</p>
      </div>
    )
  }

  if (!bagli) {
    return (
      <div className="mail-sayfasi">
        <h1>Mail</h1>
        {hata && <p className="hata-mesaji">{hata}</p>}
        <div className="kutucuk mail-baglan-kutu">
          <p>
            Gelen kutundaki son mailleri görmek için Google hesabını bağla. Bu bağlantı aynı
            zamanda Takvim sayfasında Google Takvim'ini senkronize etmek için de kullanılır.
          </p>
          <button type="button" className="mail-baglan-buton" onClick={baglan}>
            Google Hesabını Bağla
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mail-sayfasi">
      <div className="sayfa-baslik-satiri">
        <h1>Mail</h1>
        <button type="button" className="github-degistir-buton" onClick={baglantiyiKes}>
          Bağlantıyı Kes
        </button>
      </div>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {mailler.length === 0 ? (
        <p className="bos-mesaj">Gelen kutusu boş.</p>
      ) : (
        <ul className="mail-listesi">
          {mailler.map((mail) => (
            <li
              key={mail.id}
              className={`mail-satiri tiklanabilir ${mail.okunmadi ? 'okunmadi' : ''}`}
              onClick={() => setSeciliMail(mail)}
            >
              <div className="mail-ust-satir">
                <span className="mail-kimden">{mail.kimden}</span>
                <span className="mail-tarih">{mail.tarih}</span>
              </div>
              <div className="mail-konu">{mail.konu}</div>
              <div className="mail-ozet">{mail.ozet}</div>
            </li>
          ))}
        </ul>
      )}

      {seciliMail && (
        <MailDetayPaneli
          mailId={seciliMail.id}
          ozetMetni={seciliMail.ozet}
          onKapat={() => setSeciliMail(null)}
        />
      )}
    </div>
  )
}

export default Mail
