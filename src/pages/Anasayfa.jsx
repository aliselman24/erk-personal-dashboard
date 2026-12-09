import { useState } from 'react'
import SaatWidget from '../components/widgets/SaatWidget'
import HavaDurumuWidget from '../components/widgets/HavaDurumuWidget'
import DovizWidget from '../components/widgets/DovizWidget'
import GununOzetiWidget from '../components/widgets/GununOzetiWidget'
import YaklasanProjelerWidget from '../components/widgets/YaklasanProjelerWidget'
import HizliNotWidget from '../components/widgets/HizliNotWidget'
import MiniTakvimWidget from '../components/widgets/MiniTakvimWidget'
import DerslerGorevlerWidget from '../components/widgets/DerslerGorevlerWidget'
import ZihinHavuzuWidget from '../components/widgets/ZihinHavuzuWidget'
import './Anasayfa.css'

function Anasayfa() {
  const [yenilemeKodu, setYenilemeKodu] = useState(0)

  const sayfaYenile = () => {
    setYenilemeKodu((onceki) => onceki + 1)
  }

  return (
    <div className="anasayfa">
      <div className="anasayfa-ust-bilgi">
        <h2>Kişisel Pano</h2>
        <button className="yenile-buton" onClick={sayfaYenile} title="Tüm verileri güncelle">
          🔄 Yenile
        </button>
      </div>

      <div className="anasayfa-izgara" key={yenilemeKodu}>
        {/* 1. SATIR: Günün Özeti */}
        <div className="bento-hucre span-4-col">
          <GununOzetiWidget />
        </div>

        {/* 2. SATIR: Döviz (2x2), Yanında Birleşik Saat+Takvim, Altında Yaklaşan Projeler */}
        <div className="bento-hucre span-2-col span-2-row">
          <DovizWidget />
        </div>
        
        {/* İŞTE BURASI: Saat ve Takvim aynı dikdörtgen kutunun içinde birleşiyor */}
        <div className="bento-hucre span-2-col">
          <div className="kutucuk zaman-takvim-birlesik">
            <div className="zaman-yarisi">
              <SaatWidget />
            </div>
            <div className="takvim-yarisi">
              <MiniTakvimWidget />
            </div>
          </div>
        </div>

        <div className="bento-hucre span-2-col">
          <YaklasanProjelerWidget />
        </div>

        {/* 3. SATIR: Hava Durumu, Zihin Havuzu ve Dersler */}
        <div className="bento-hucre">
          <HavaDurumuWidget />
        </div>
        <div className="bento-hucre span-2-col">
          <ZihinHavuzuWidget />
        </div>
        <div className="bento-hucre">
          <DerslerGorevlerWidget />
        </div>

        {/* 4. SATIR: Hızlı Notlar (Tekrar boydan boya uzayacak ve esneyecek) */}
        <div className="bento-hucre span-4-col">
          <HizliNotWidget />
        </div>
      </div>
    </div>
  )
}

export default Anasayfa