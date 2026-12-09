import { useEffect, useRef, useState } from 'react'
import { api } from '../utils/api'
import './ZihinBosaltmaPaneli.css'

function ZihinBosaltmaPaneli() {
  const [acik, setAcik] = useState(false)
  const [metin, setMetin] = useState('')
  const [presleniyor, setPresleniyor] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    function klavyeDinle(e) {
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault()
        if (!presleniyor) setAcik((mevcut) => !mevcut)
      }
      if (e.code === 'Escape' && acik && !presleniyor) {
        setAcik(false)
      }
    }
    window.addEventListener('keydown', klavyeDinle)
    return () => window.removeEventListener('keydown', klavyeDinle)
  }, [acik, presleniyor])

  useEffect(() => {
    if (acik) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setTimeout(() => {
        setMetin('')
        setPresleniyor(false)
      }, 200) 
    }
  }, [acik])

  function gonder(e) {
    e?.preventDefault()
    const temizMetin = metin.trim()
    if (!temizMetin || presleniyor) return

    setPresleniyor(true) // Animasyonu tetikle

    // Animasyon süresi kadar (0.75 sn) bekle, sonra API'ye gönder ve kapat
    setTimeout(async () => {
      try {
        await api.post('/api/notlar', { metin: temizMetin })
      } catch (hata) {
        console.error('Not kaydedilemedi:', hata)
      } finally {
        setAcik(false)
      }
    }, 1000) 
  }

  function tusKontrol(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      gonder()
    }
  }

  if (!acik) return null

  return (
    <>
      <div className="zb-perde" onClick={() => !presleniyor && setAcik(false)} />
      <div className="zb-panel">
        <form onSubmit={gonder}>
          {/* Animasyon sınıfı buraya eklendi */}
          <textarea
            ref={inputRef}
            className={presleniyor ? 'pres-animasyonu' : ''}
            value={metin}
            onChange={(e) => setMetin(e.target.value)}
            onKeyDown={tusKontrol}
            placeholder="Aklındakini hemen dök ve Enter'a bas..."
            disabled={presleniyor}
          />
          <div className="zb-alt">
            <span className="zb-kisayol-bilgi">
              <strong>Enter</strong> ile presle, <strong>ESC</strong> ile çık
            </span>
            <button type="submit" disabled={presleniyor} style={{ minWidth: '120px' }}>
              {presleniyor ? 'Eziliyor 💥...' : 'Boşalt'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default ZihinBosaltmaPaneli