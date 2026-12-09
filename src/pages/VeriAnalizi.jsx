import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import './VeriAnalizi.css'

function GorevTrendGrafigi({ veri }) {
  const [vurgulanan, setVurgulanan] = useState(null)
  const maksimum = Math.max(1, ...veri.map((g) => g.tamamlanan))

  return (
    <div className="kutucuk grafik-kutucugu">
      <p className="kutucuk-baslik">Son 14 Gün · Tamamlanan Görevler</p>

      {vurgulanan !== null && (
        <div className="grafik-ipucu">
          {new Date(`${veri[vurgulanan].tarih}T00:00:00`).toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
          })}
          {' · '}
          {veri[vurgulanan].tamamlanan} görev
        </div>
      )}

      <div className="bar-grafik">
        {veri.map((gun, indeks) => (
          <div
            key={gun.tarih}
            className="bar-sutun"
            onMouseEnter={() => setVurgulanan(indeks)}
            onMouseLeave={() => setVurgulanan(null)}
          >
            <div
              className="bar-cubuk"
              style={{ height: `${Math.max(3, (gun.tamamlanan / maksimum) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="bar-eksen-etiketleri">
        {veri.map((gun) => (
          <span key={gun.tarih} className="bar-eksen-etiket">
            {new Date(`${gun.tarih}T00:00:00`).getDate()}
          </span>
        ))}
      </div>
    </div>
  )
}

function AliskanlikOranGrafigi({ veri }) {
  if (veri.length === 0) {
    return (
      <div className="kutucuk grafik-kutucugu">
        <p className="kutucuk-baslik">Alışkanlık Tamamlama Oranı (son 30 gün)</p>
        <p className="bos-mesaj">Henüz alışkanlık eklenmedi.</p>
      </div>
    )
  }

  return (
    <div className="kutucuk grafik-kutucugu">
      <p className="kutucuk-baslik">Alışkanlık Tamamlama Oranı (son 30 gün)</p>
      {veri.map((oge) => (
        <div key={oge.ad} className="yatay-bar-satiri">
          <span className="yatay-bar-etiket">{oge.ad}</span>
          <div className="yatay-bar-dis">
            <div className="yatay-bar-ic" style={{ width: `${oge.oran}%` }} />
          </div>
          <span className="yatay-bar-deger">%{oge.oran}</span>
        </div>
      ))}
    </div>
  )
}

function VeriAnalizi() {
  const [gorevTrendi, setGorevTrendi] = useState([])
  const [aliskanlikOranlari, setAliskanlikOranlari] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    Promise.all([api.get('/api/analiz/gorev-trendi'), api.get('/api/analiz/aliskanlik-oranlari')])
      .then(([trend, oranlar]) => {
        setGorevTrendi(trend)
        setAliskanlikOranlari(oranlar)
      })
      .catch(() => setHata('Analiz verisi yüklenemedi.'))
      .finally(() => setYukleniyor(false))
  }, [])

  return (
    <div className="veri-analizi-sayfasi">
      <h1>Kişisel Veri Analizi</h1>

      {hata && <p className="hata-mesaji">{hata}</p>}

      {yukleniyor ? (
        <p className="bos-mesaj">Yükleniyor...</p>
      ) : (
        <div className="analiz-izgara">
          <GorevTrendGrafigi veri={gorevTrendi} />
          <AliskanlikOranGrafigi veri={aliskanlikOranlari} />
        </div>
      )}
    </div>
  )
}

export default VeriAnalizi
