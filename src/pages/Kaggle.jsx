import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import '../styles/ortak-liste.css'
import './Kaggle.css'

function Kaggle() {
  const [datasetler, setDatasetler] = useState([])
  const [kerneller, setKerneller] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api
      .get('/api/kaggle/ozet')
      .then((veri) => {
        setDatasetler(veri.datasetler)
        setKerneller(veri.kerneller)
      })
      .catch(() => setHata('Kaggle verisi alınamadı.'))
      .finally(() => setYukleniyor(false))
  }, [])

  return (
    <div className="kaggle-sayfasi">
      <h1>Kaggle</h1>

      {hata && <p className="hata-mesaji">{hata}</p>}
      {yukleniyor && <p className="bos-mesaj">Yükleniyor...</p>}

      {!yukleniyor && !hata && (
        <div className="kaggle-izgara">
          <div className="kutucuk">
            <p className="kutucuk-baslik">Dataset'lerim ({datasetler.length})</p>
            {datasetler.length === 0 ? (
              <p className="bos-mesaj">Herkese açık dataset bulunamadı.</p>
            ) : (
              datasetler.map((d) => (
                <a
                  key={d.ref}
                  className="kaggle-satiri"
                  href={d.url}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <div className="kaggle-satiri-baslik">{d.title}</div>
                  <div className="kaggle-satiri-alt">
                    {d.voteCount} oy · {d.downloadCount} indirme
                  </div>
                </a>
              ))
            )}
          </div>

          <div className="kutucuk">
            <p className="kutucuk-baslik">Defterlerim ({kerneller.length})</p>
            {kerneller.length === 0 ? (
              <p className="bos-mesaj">Herkese açık defter (kernel) bulunamadı.</p>
            ) : (
              kerneller.map((k) => (
                <a
                  key={k.ref}
                  className="kaggle-satiri"
                  href={`https://www.kaggle.com/code/${k.ref}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <div className="kaggle-satiri-baslik">{k.title}</div>
                  <div className="kaggle-satiri-alt">{k.author}</div>
                </a>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Kaggle
