import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(
    prefix="/api/etkinlikler", tags=["etkinlikler"], dependencies=[Depends(giris_gerekli)]
)


class EtkinlikOlustur(BaseModel):
    baslik: str
    tarih: str  # YYYY-MM-DD
    saat: str | None = None


@router.get("")
def etkinlikleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute(
            "SELECT * FROM etkinlikler ORDER BY tarih, saat IS NULL, saat"
        ).fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("", status_code=201)
def etkinlik_ekle(istek: EtkinlikOlustur):
    baslik = istek.baslik.strip()
    if not baslik:
        raise HTTPException(status_code=400, detail="Etkinlik başlığı boş olamaz")
    if not istek.tarih.strip():
        raise HTTPException(status_code=400, detail="Etkinlik tarihi gerekli")
    yeni = {
        "id": str(uuid.uuid4()),
        "baslik": baslik,
        "tarih": istek.tarih.strip(),
        "saat": istek.saat.strip() if istek.saat else None,
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO etkinlikler (id, baslik, tarih, saat, olusturulma) VALUES (?, ?, ?, ?, ?)",
            (yeni["id"], yeni["baslik"], yeni["tarih"], yeni["saat"], yeni["olusturulma"]),
        )
    return yeni


@router.delete("/{etkinlik_id}", status_code=204)
def etkinlik_sil(etkinlik_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM etkinlikler WHERE id = ?", (etkinlik_id,))
