import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(
    prefix="/api/yer-imleri", tags=["yer-imleri"], dependencies=[Depends(giris_gerekli)]
)


class YerImiOlustur(BaseModel):
    baslik: str
    url: str
    etiket: str = ""


@router.get("")
def yer_imlerini_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM yer_imleri ORDER BY olusturulma DESC").fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("", status_code=201)
def yer_imi_ekle(istek: YerImiOlustur):
    baslik = istek.baslik.strip()
    url = istek.url.strip()
    if not baslik or not url:
        raise HTTPException(status_code=400, detail="Başlık ve bağlantı gerekli")
    if not url.startswith(("http://", "https://")):
        url = f"https://{url}"
    yeni = {
        "id": str(uuid.uuid4()),
        "baslik": baslik,
        "url": url,
        "etiket": istek.etiket.strip(),
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO yer_imleri (id, baslik, url, etiket, olusturulma) VALUES (?, ?, ?, ?, ?)",
            (yeni["id"], yeni["baslik"], yeni["url"], yeni["etiket"], yeni["olusturulma"]),
        )
    return yeni


@router.delete("/{yer_imi_id}", status_code=204)
def yer_imi_sil(yer_imi_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM yer_imleri WHERE id = ?", (yer_imi_id,))
