import uuid
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(prefix="/api/projeler", tags=["projeler"], dependencies=[Depends(giris_gerekli)])

Durum = Literal["Planlanıyor", "Devam Ediyor", "Tamamlandı"]


class ProjeOlustur(BaseModel):
    ad: str
    aciklama: str = ""
    durum: Durum = "Planlanıyor"
    son_tarih: str | None = None


class ProjeGuncelle(BaseModel):
    durum: Durum


@router.get("")
def projeleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM projeler ORDER BY olusturulma DESC").fetchall()
        return [dict(satir) for satir in satirlar]


@router.get("/yaklasanlar")
def yaklasan_projeleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute(
            """
            SELECT * FROM projeler
            WHERE son_tarih IS NOT NULL AND son_tarih != '' AND durum != 'Tamamlandı'
            ORDER BY son_tarih
            LIMIT 5
            """
        ).fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("", status_code=201)
def proje_ekle(istek: ProjeOlustur):
    ad = istek.ad.strip()
    if not ad:
        raise HTTPException(status_code=400, detail="Proje adı boş olamaz")
    yeni = {
        "id": str(uuid.uuid4()),
        "ad": ad,
        "aciklama": istek.aciklama.strip(),
        "durum": istek.durum,
        "olusturulma": datetime.now(timezone.utc).isoformat(),
        "son_tarih": istek.son_tarih,
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO projeler (id, ad, aciklama, durum, olusturulma, son_tarih) VALUES (?, ?, ?, ?, ?, ?)",
            (
                yeni["id"],
                yeni["ad"],
                yeni["aciklama"],
                yeni["durum"],
                yeni["olusturulma"],
                yeni["son_tarih"],
            ),
        )
    return yeni


@router.patch("/{proje_id}")
def proje_guncelle(proje_id: str, istek: ProjeGuncelle):
    with baglanti_al() as baglanti:
        sonuc = baglanti.execute(
            "UPDATE projeler SET durum = ? WHERE id = ?", (istek.durum, proje_id)
        )
        if sonuc.rowcount == 0:
            raise HTTPException(status_code=404, detail="Proje bulunamadı")
    return {"ok": True}


@router.delete("/{proje_id}", status_code=204)
def proje_sil(proje_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM projeler WHERE id = ?", (proje_id,))
