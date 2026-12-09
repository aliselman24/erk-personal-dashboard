import { useState } from 'react'
import { api } from '../utils/api'
import './AiAsistan.css'

function AiAsistan() {
  const [acik, setAcik] = useState(false)
  const [mesajlar, setMesajlar] = useState([])
  const [girdi, setGirdi] = useState('')
  const [gonderiliyor, setGonderiliyor] = useState(false)

  async function mesajGonder(olay) {
    olay.preventDefault()
    const metin = girdi.trim()
    if (!metin || gonderiliyor) return

    const guncelMesajlar = [...mesajlar, { rol: 'user', icerik: metin }]
    setMesajlar(guncelMesajlar)
    setGirdi('')
    setGonderiliyor(true)

    try {
      const sonuc = await api.post('/api/ai-asistan/sohbet', { mesajlar: guncelMesajlar })
      setMesajlar((onceki) => [...onceki, { rol: 'assistant', icerik: sonuc.yanit }])
    } catch {
      setMesajlar((onceki) => [
        ...onceki,
        { rol: 'assistant', icerik: 'Şu an yanıt veremiyorum. Lütfen daha sonra tekrar dene.' },
      ])
    } finally {
      setGonderiliyor(false)
    }
  }

  return (
    <>
      {acik && (
        <div className="ai-panel">
          <div className="ai-panel-baslik">
            <span>AI Asistan</span>
            <button type="button" className="ai-panel-kapat" onClick={() => setAcik(false)} aria-label="Kapat">
              ✕
            </button>
          </div>

          <div className="ai-mesajlar">
            {mesajlar.length === 0 ? (
              <p className="ai-bos">Bir soru sor, kod açıklat ya da metin özetlet.</p>
            ) : (
              mesajlar.map((mesaj, indeks) => (
                <div key={indeks} className={`ai-mesaj ${mesaj.rol === 'user' ? 'kullanici' : 'asistan'}`}>
                  {mesaj.icerik}
                </div>
              ))
            )}
            {gonderiliyor && <div className="ai-mesaj asistan">Yazıyor...</div>}
          </div>

          <form className="ai-form" onSubmit={mesajGonder}>
            <input
              value={girdi}
              onChange={(olay) => setGirdi(olay.target.value)}
              placeholder="Bir şey sor..."
              disabled={gonderiliyor}
            />
            <button type="submit" disabled={gonderiliyor}>
              Gönder
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="ai-baslatma-buton"
        onClick={() => setAcik((onceki) => !onceki)}
        aria-label="AI asistanı aç"
      >
        {acik ? '✕' : '💬'}
      </button>
    </>
  )
}

export default AiAsistan
