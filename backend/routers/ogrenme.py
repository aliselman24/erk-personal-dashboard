import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(prefix="/api/ogrenme", tags=["ogrenme"], dependencies=[Depends(giris_gerekli)])


class OgrenmeOlustur(BaseModel):
    ad: str
    yuzde: int = Field(default=0, ge=0, le=100)


class OgrenmeGuncelle(BaseModel):
    yuzde: int = Field(ge=0, le=100)


@router.get("")
def ogrenmeleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute(
            "SELECT * FROM ogrenme_ilerlemeleri ORDER BY olusturulma"
        ).fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("", status_code=201)
def ogrenme_ekle(istek: OgrenmeOlustur):
    ad = istek.ad.strip()
    if not ad:
        raise HTTPException(status_code=400, detail="Ad boş olamaz")
    yeni = {
        "id": str(uuid.uuid4()),
        "ad": ad,
        "yuzde": istek.yuzde,
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO ogrenme_ilerlemeleri (id, ad, yuzde, olusturulma) VALUES (?, ?, ?, ?)",
            (yeni["id"], yeni["ad"], yeni["yuzde"], yeni["olusturulma"]),
        )
    return yeni


@router.patch("/{ogrenme_id}")
def ogrenme_guncelle(ogrenme_id: str, istek: OgrenmeGuncelle):
    with baglanti_al() as baglanti:
        sonuc = baglanti.execute(
            "UPDATE ogrenme_ilerlemeleri SET yuzde = ? WHERE id = ?", (istek.yuzde, ogrenme_id)
        )
        if sonuc.rowcount == 0:
            raise HTTPException(status_code=404, detail="Kayıt bulunamadı")
    return {"ok": True}


@router.delete("/{ogrenme_id}", status_code=204)
def ogrenme_sil(ogrenme_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM ogrenme_ilerlemeleri WHERE id = ?", (ogrenme_id,))
