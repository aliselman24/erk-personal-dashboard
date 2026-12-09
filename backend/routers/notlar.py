import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(prefix="/api/notlar", tags=["notlar"], dependencies=[Depends(giris_gerekli)])


class NotOlustur(BaseModel):
    metin: str


@router.get("")
def notlari_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM notlar ORDER BY tarih DESC").fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("", status_code=201)
def not_ekle(istek: NotOlustur):
    metin = istek.metin.strip()
    if not metin:
        raise HTTPException(status_code=400, detail="Not metni boş olamaz")
    yeni = {
        "id": str(uuid.uuid4()),
        "metin": metin,
        "tarih": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO notlar (id, metin, tarih) VALUES (?, ?, ?)",
            (yeni["id"], yeni["metin"], yeni["tarih"]),
        )
    return yeni


@router.delete("/{not_id}", status_code=204)
def not_sil(not_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM notlar WHERE id = ?", (not_id,))
