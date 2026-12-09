import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(
    prefix="/api/aliskanliklar", tags=["aliskanliklar"], dependencies=[Depends(giris_gerekli)]
)


class AliskanlikOlustur(BaseModel):
    ad: str


class GunIsaretle(BaseModel):
    tarih: str  # YYYY-MM-DD


def satiri_donustur(satir):
    veri = dict(satir)
    veri["tamamlanan_tarihler"] = json.loads(veri["tamamlanan_tarihler"])
    return veri


@router.get("")
def aliskanliklari_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM aliskanliklar ORDER BY olusturulma").fetchall()
        return [satiri_donustur(satir) for satir in satirlar]


@router.post("", status_code=201)
def aliskanlik_ekle(istek: AliskanlikOlustur):
    ad = istek.ad.strip()
    if not ad:
        raise HTTPException(status_code=400, detail="Alışkanlık adı boş olamaz")
    yeni = {
        "id": str(uuid.uuid4()),
        "ad": ad,
        "tamamlanan_tarihler": "[]",
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO aliskanliklar (id, ad, tamamlanan_tarihler, olusturulma) VALUES (?, ?, ?, ?)",
            (yeni["id"], yeni["ad"], yeni["tamamlanan_tarihler"], yeni["olusturulma"]),
        )
    return satiri_donustur(yeni)


@router.patch("/{aliskanlik_id}/gun")
def gun_isaretle(aliskanlik_id: str, istek: GunIsaretle):
    with baglanti_al() as baglanti:
        satir = baglanti.execute(
            "SELECT * FROM aliskanliklar WHERE id = ?", (aliskanlik_id,)
        ).fetchone()
        if satir is None:
            raise HTTPException(status_code=404, detail="Alışkanlık bulunamadı")
        tarihler = json.loads(satir["tamamlanan_tarihler"])
        if istek.tarih in tarihler:
            tarihler.remove(istek.tarih)
        else:
            tarihler.append(istek.tarih)
        baglanti.execute(
            "UPDATE aliskanliklar SET tamamlanan_tarihler = ? WHERE id = ?",
            (json.dumps(tarihler), aliskanlik_id),
        )
        return {"tamamlanan_tarihler": tarihler}


@router.delete("/{aliskanlik_id}", status_code=204)
def aliskanlik_sil(aliskanlik_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM aliskanliklar WHERE id = ?", (aliskanlik_id,))
