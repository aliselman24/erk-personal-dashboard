import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(
    prefix="/api/ders-programi", tags=["ders-programi"], dependencies=[Depends(giris_gerekli)]
)

GUN_SIRASI = {
    "Pazartesi": 0,
    "Salı": 1,
    "Çarşamba": 2,
    "Perşembe": 3,
    "Cuma": 4,
    "Cumartesi": 5,
    "Pazar": 6,
}


class DersOlustur(BaseModel):
    ders: str
    gun: str
    baslangic: str
    bitis: str


@router.get("")
def dersleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM ders_programi").fetchall()
        dersler = [dict(satir) for satir in satirlar]
        dersler.sort(key=lambda d: (GUN_SIRASI.get(d["gun"], 7), d["baslangic"]))
        return dersler


@router.post("", status_code=201)
def ders_ekle(istek: DersOlustur):
    ders = istek.ders.strip()
    if not ders or istek.gun not in GUN_SIRASI:
        raise HTTPException(status_code=400, detail="Ders adı ve geçerli bir gün gerekli")
    yeni = {
        "id": str(uuid.uuid4()),
        "ders": ders,
        "gun": istek.gun,
        "baslangic": istek.baslangic,
        "bitis": istek.bitis,
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO ders_programi (id, ders, gun, baslangic, bitis, olusturulma) VALUES (?, ?, ?, ?, ?, ?)",
            (
                yeni["id"],
                yeni["ders"],
                yeni["gun"],
                yeni["baslangic"],
                yeni["bitis"],
                yeni["olusturulma"],
            ),
        )
    return yeni


@router.delete("/{ders_id}", status_code=204)
def ders_sil(ders_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM ders_programi WHERE id = ?", (ders_id,))


class TeslimOlustur(BaseModel):
    baslik: str
    tarih: str


@router.get("/teslimler")
def teslimleri_listele():
    with baglanti_al() as baglanti:
        satirlar = baglanti.execute("SELECT * FROM teslimler ORDER BY tarih").fetchall()
        return [dict(satir) for satir in satirlar]


@router.post("/teslimler", status_code=201)
def teslim_ekle(istek: TeslimOlustur):
    baslik = istek.baslik.strip()
    if not baslik or not istek.tarih.strip():
        raise HTTPException(status_code=400, detail="Başlık ve tarih gerekli")
    yeni = {
        "id": str(uuid.uuid4()),
        "baslik": baslik,
        "tarih": istek.tarih.strip(),
        "olusturulma": datetime.now(timezone.utc).isoformat(),
    }
    with baglanti_al() as baglanti:
        baglanti.execute(
            "INSERT INTO teslimler (id, baslik, tarih, olusturulma) VALUES (?, ?, ?, ?)",
            (yeni["id"], yeni["baslik"], yeni["tarih"], yeni["olusturulma"]),
        )
    return yeni


@router.delete("/teslimler/{teslim_id}", status_code=204)
def teslim_sil(teslim_id: str):
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM teslimler WHERE id = ?", (teslim_id,))
