import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(prefix="/api/gorevler", tags=["gorevler"], dependencies=[Depends(giris_gerekli)])


class GorevOlustur(BaseModel):
    metin: str


class GorevGuncelle(BaseModel):
    tamamlandi: bool


@router.get("")
def gorevleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM gorevler ORDER BY olusturulma").fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("", status_code=201)
def gorev_ekle(istek: GorevOlustur):
    metin = istek.metin.strip()
    if not metin:
        raise HTTPException(status_code=400, detail="Görev metni boş olamaz")
    yeni = {
        "id": str(uuid.uuid4()),
        "metin": metin,
        "tamamlandi": 0,
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO gorevler (id, metin, tamamlandi, olusturulma) VALUES (?, ?, ?, ?)",
            (yeni["id"], yeni["metin"], yeni["tamamlandi"], yeni["olusturulma"]),
        )
    return yeni


@router.patch("/{gorev_id}")
def gorev_guncelle(gorev_id: str, istek: GorevGuncelle):
    tamamlanma_tarihi = datetime.now(timezone.utc).isoformat() if istek.tamamlandi else None
    with baglanti_al() as baglanti:
        sonuc = baglanti.execute(
            "UPDATE gorevler SET tamamlandi = ?, tamamlanma_tarihi = ? WHERE id = ?",
            (int(istek.tamamlandi), tamamlanma_tarihi, gorev_id),
        )
        if sonuc.rowcount == 0:
            raise HTTPException(status_code=404, detail="Görev bulunamadı")
    return {"ok": True}


@router.delete("/{gorev_id}", status_code=204)
def gorev_sil(gorev_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM gorevler WHERE id = ?", (gorev_id,))
