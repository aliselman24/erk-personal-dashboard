import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AiAsistan from './components/AiAsistan'
import Menu from './components/Menu'
import ZihinBosaltmaPaneli from './components/ZihinBosaltmaPaneli'
import Anasayfa from './pages/Anasayfa'
import DersProgrami from './pages/DersProgrami'
import GelistiriciAraclari from './pages/GelistiriciAraclari'
import Github from './pages/Github'
import Giris from './pages/Giris'
import Haberler from './pages/Haberler'
import Kaggle from './pages/Kaggle'
import Mail from './pages/Mail'
import Notlar from './pages/Notlar'
import Ogrenme from './pages/Ogrenme'
import Pomodoro from './pages/Pomodoro'
import Projeler from './pages/Projeler'
import Takvim from './pages/Takvim'
import VeriAnalizi from './pages/VeriAnalizi'
import Yapilacaklar from './pages/Yapilacaklar'
import YerImleri from './pages/YerImleri'
import { oturumAcikMi } from './utils/kimlikDogrulama'

function KorumaliDuzen() {
  if (!oturumAcikMi()) {
    return <Navigate to="/giris" replace />
  }

  return (
    <div className="uygulama-govdesi">
      <Menu />
      <main className="sayfa-icerik">
        <Routes>
          <Route path="/" element={<Anasayfa />} />
          <Route path="/yapilacaklar" element={<Yapilacaklar />} />
          <Route path="/notlar" element={<Notlar />} />
          <Route path="/projeler" element={<Projeler />} />
          <Route path="/takvim" element={<Takvim />} />
          <Route path="/gelistirici-araclari" element={<GelistiriciAraclari />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/yer-imleri" element={<YerImleri />} />
          <Route path="/ders-programi" element={<DersProgrami />} />
          <Route path="/ogrenme" element={<Ogrenme />} />
          <Route path="/haberler" element={<Haberler />} />
          <Route path="/github" element={<Github />} />
          <Route path="/kaggle" element={<Kaggle />} />
          <Route path="/veri-analizi" element={<VeriAnalizi />} />
          <Route path="/mail" element={<Mail />} />
        </Routes>
      </main>
      <AiAsistan />
      <ZihinBosaltmaPaneli />
    </div>
  )
}

function App() {
  // Uygulama ilk açıldığında kaydedilmiş temayı uygula
  useEffect(() => {
    const kayitliTema = localStorage.getItem('panom-tema') || 'varsayilan'
    document.documentElement.setAttribute('data-theme', kayitliTema)
  }, [])

  return (
    <Routes>
      <Route path="/giris" element={<Giris />} />
      <Route path="/*" element={<KorumaliDuzen />} />
    </Routes>
  )
}

export default App