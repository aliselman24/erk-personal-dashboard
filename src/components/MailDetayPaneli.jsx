import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import './MailDetayPaneli.css'

function MailDetayPaneli({ mailId, ozetMetni, onKapat }) {
  const [detay, setDetay] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    let iptalEdildi = false
    setYukleniyor(true)
    setHata('')
    api
      .get(`/api/mail/mesaj/${mailId}`)
      .then((veri) => {
        if (!iptalEdildi) setDetay(veri)
      })
      .catch(() => {
        if (!iptalEdildi) setHata('Mail içeriği yüklenemedi.')
      })
      .finally(() => {
        if (!iptalEdildi) setYukleniyor(false)
      })
    return () => {
      iptalEdildi = true
    }
  }, [mailId])

  return (
    <>
      <div className="mail-perde" onClick={onKapat} />
      <aside className="mail-detay-paneli">
        <div className="mail-detay-ust">
          <div className="mail-detay-baslik-blok">
            <div className="mail-detay-konu">{detay?.konu || '...'}</div>
            <div className="mail-detay-meta">
              <span>
                <strong>Kimden:</strong> {detay?.kimden || '...'}
              </span>
              {detay?.kime && (
                <span>
                  <strong>Kime:</strong> {detay.kime}
                </span>
              )}
              <span>{detay?.tarih}</span>
            </div>
          </div>
          <button type="button" className="mail-detay-kapat" onClick={onKapat} aria-label="Kapat">
            ✕
          </button>
        </div>

        {yukleniyor && (
          <div className="mail-detay-govde">
            <p className="bos-mesaj">Yükleniyor...</p>
          </div>
        )}

        {!yukleniyor && hata && (
          <div className="mail-detay-govde">
            <p className="hata-mesaji">{hata}</p>
          </div>
        )}

        {!yukleniyor && !hata && detay?.html && (
          <div className="mail-detay-govde" style={{ padding: 0, display: 'flex' }}>
            <iframe
              className="mail-detay-iframe"
              // 1. ADIM: Güvenliği bozmadan linklerin yeni sekmede açılmasına izin veriyoruz
              sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin"
              // 2. ADIM: HTML'in en başına gizli bir kod ekleyip, tüm linkleri yeni sekmeye zorluyoruz
              srcDoc={`<base target="_blank" />${detay.html}`}
              title={detay.konu}
            />
          </div>
        )}

        {!yukleniyor && !hata && !detay?.html && (
          <div className="mail-detay-govde">
            <pre className="mail-detay-metin">{detay?.duzMetin || ozetMetni}</pre>
          </div>
        )}
      </aside>
    </>
  )
}

export default MailDetayPaneli
