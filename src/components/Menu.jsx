import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { tokenSil } from '../utils/kimlikDogrulama'
import './Menu.css'

const GRUPLAR = [
  {
    baslik: 'Genel',
    baglantilar: [{ yol: '/', etiket: 'Anasayfa', bitis: true }],
  },
  {
    baslik: 'Üretkenlik',
    baglantilar: [
      { yol: '/yapilacaklar', etiket: 'Yapılacaklar' },
      { yol: '/notlar', etiket: 'Zihin Havuzu (Notlar)' },
      { yol: '/projeler', etiket: 'Projeler' },
      { yol: '/takvim', etiket: 'Takvim' },
    ],
  },
  {
    baslik: 'Araçlar',
    baglantilar: [
      { yol: '/gelistirici-araclari', etiket: 'Geliştirici Araçları' },
      { yol: '/pomodoro', etiket: 'Pomodoro' },
      { yol: '/yer-imleri', etiket: 'Yer İmleri' },
    ],
  },
  {
    baslik: 'Eğitim',
    baglantilar: [
      { yol: '/ders-programi', etiket: 'Ders Programı' },
      { yol: '/ogrenme', etiket: 'Öğrenme İlerlemesi' },
    ],
  },
  {
    baslik: 'Takip',
    baglantilar: [
      { yol: '/haberler', etiket: 'Haberler' },
      { yol: '/github', etiket: 'GitHub' },
      { yol: '/kaggle', etiket: 'Kaggle' },
    ],
  },
  {
    baslik: 'Analiz',
    baglantilar: [
      { yol: '/veri-analizi', etiket: 'Veri Analizi' },
      { yol: '/mail', etiket: 'Mail' },
    ],
  },
]

// Yeni Tema Seçeneklerimiz
const TEMALAR = [
  // 1. Satır: Klasik ve Profesyonel
  { id: 'varsayilan', ad: 'Gece Mavisi', renk: '#6366f1' },
  { id: 'okyanus', ad: 'Okyanus Mavisi', renk: '#0ea5e9' },
  { id: 'orman', ad: 'Zümrüt Yeşili', renk: '#10b981' },
  { id: 'gunbatimi', ad: 'Kızıl Günbatımı', renk: '#f43f5e' },
  
  // 2. Satır: Soft ve Pastel
  { id: 'lila', ad: 'Soft Lila', renk: '#8b5cf6' },
  { id: 'adacayi', ad: 'Adaçayı Yeşili', renk: '#14b8a6' },
  { id: 'seftali', ad: 'Tatlı Şeftali', renk: '#f97316' },
  { id: 'gunisigi', ad: 'Gün Işığı', renk: '#f59e0b' },
  
  // 3. Satır: İç Açıcı ve Canlı
  { id: 'kiraz', ad: 'Kiraz Çiçeği', renk: '#ec4899' },
  { id: 'limonata', ad: 'Limonata', renk: '#eab308' },
  { id: 'nane', ad: 'Taze Nane', renk: '#06b6d4' },
  { id: 'uzum', ad: 'Üzüm Buğusu', renk: '#d946ef' },
  
  // 4. Satır: Sakin ve Doğal
  { id: 'geceyarisi', ad: 'Gece Yarısı Grisi', renk: '#475569' },
  { id: 'matcha', ad: 'Matcha Yeşili', renk: '#84cc16' },
  { id: 'kiremit', ad: 'Kiremit Kırmızısı', renk: '#ef4444' },
  { id: 'kahve', ad: 'Kahve Köpüğü', renk: '#78716c' }
]

function Menu() {
  const [acik, setAcik] = useState(false)
  const [aktifTema, setAktifTema] = useState('varsayilan')
  const yonlendir = useNavigate()

  useEffect(() => {
    setAktifTema(localStorage.getItem('panom-tema') || 'varsayilan')
  }, [])

  function cikisYap() {
    tokenSil()
    yonlendir('/giris')
  }

  function temaDegistir(temaId) {
    setAktifTema(temaId)
    localStorage.setItem('panom-tema', temaId)
    document.documentElement.setAttribute('data-theme', temaId)
  }

  return (
    <>
      <button
        type="button"
        className="mobil-menu-buton"
        onClick={() => setAcik(true)}
        aria-label="Menüyü aç"
      >
        ☰
      </button>

      {acik && <div className="menu-perde" onClick={() => setAcik(false)} />}

      <aside className={`kenar-cubugu ${acik ? 'acik' : ''}`}>
        <div className="marka">Kişisel Panom</div>

        <nav className="kenar-menu">
          {GRUPLAR.map((grup) => (
            <div key={grup.baslik} className="menu-grubu">
              <p className="grup-baslik">{grup.baslik}</p>
              {grup.baglantilar.map((baglanti) => (
                <NavLink
                  key={baglanti.yol}
                  to={baglanti.yol}
                  end={baglanti.bitis}
                  onClick={() => setAcik(false)}
                >
                  {baglanti.etiket}
                </NavLink>
              ))}
            </div>
          ))}
          
          {/* TEMA SEÇİCİ ALANI */}
          <div className="menu-grubu tema-secici-kutu">
            <p className="grup-baslik">Tema</p>
            <div className="tema-butonlari">
              {TEMALAR.map((tema) => (
                <button
                  key={tema.id}
                  onClick={() => temaDegistir(tema.id)}
                  className={`tema-yuvarlak ${aktifTema === tema.id ? 'secili' : ''}`}
                  style={{ backgroundColor: tema.renk }}
                  title={tema.ad}
                />
              ))}
            </div>
          </div>

        </nav>

        <button type="button" className="cikis-buton" onClick={cikisYap}>
          Çıkış
        </button>
      </aside>
    </>
  )
}

export default Menu