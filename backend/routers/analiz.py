import json
from datetime import datetime, timedelta, timezone

import pandas as pd
from fastapi import APIRouter, Depends

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(prefix="/api/analiz", tags=["analiz"], dependencies=[Depends(giris_gerekli)])

GUN_SAYISI = 14
PENCERE_GUN = 30


@router.get("/gorev-trendi")
def gorev_trendi():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute(
            "SELECT tamamlanma_tarihi FROM gorevler WHERE tamamlanma_tarihi IS NOT NULL"
        ).fetchall()

    bugun = datetime.now(timezone.utc).date()
    son_gunler = [bugun - timedelta(days=i) for i in range(GUN_SAYISI - 1, -1, -1)]

    if not satirlar:
        return [{"tarih": gun.isoformat(), "tamamlanan": 0} for gun in son_gunler]

    df = pd.DataFrame([dict(satir) for satir in satirlar])
    df["tarih"] = pd.to_datetime(df["tamamlanma_tarihi"], format="ISO8601").dt.date
    sayilar = df.groupby("tarih").size()

    return [
        {"tarih": gun.isoformat(), "tamamlanan": int(sayilar.get(gun, 0))} for gun in son_gunler
    ]


@router.get("/aliskanlik-oranlari")
def aliskanlik_oranlari():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT ad, tamamlanan_tarihler FROM aliskanliklar").fetchall()

    if not satirlar:
        return []

    bugun = datetime.now(timezone.utc).date()
    pencere = {(bugun - timedelta(days=i)).isoformat() for i in range(PENCERE_GUN)}

    df = pd.DataFrame([dict(satir) for satir in satirlar])
    df["oran"] = df["tamamlanan_tarihler"].apply(
        lambda metin: round(len(set(json.loads(metin)) & pencere) / PENCERE_GUN * 100)
    )
    df = df.sort_values("oran", ascending=False)
    return df[["ad", "oran"]].to_dict("records")
@router.get("/piyasa/altin")
async def altin_fiyati_getir():
    # Döviz.com'un açık JSON servisinden Gram Altın fiyatını çekiyoruz
    async with httpx.AsyncClient(timeout=10) as istemci:
        try:
            yanit = await istemci.get("https://api.genelpara.com/embed/para-birimleri.json")
            if yanit.status_code == 200:
                veri = yanit.json()
                # GA = Gram Altın
                gram_altin_satis = float(veri.get("GA", {}).get("satis", 0))
                return {"gram_altin": gram_altin_satis}
            return {"gram_altin": None}
        except Exception:
            return {"gram_altin": None}