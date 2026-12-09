from fastapi import APIRouter, Depends
from pydantic import BaseModel

from auth import giris_gerekli
from database import baglanti_al

router = APIRouter(prefix="/api/hizli-not", tags=["hizli-not"], dependencies=[Depends(giris_gerekli)])


class HizliNotGuncelle(BaseModel):
    icerik: str


@router.get("")
def hizli_notu_getir():
    with baglanti_al() as baglanti:
        satir = baglanti.execute("SELECT icerik FROM hizli_not WHERE id = 1").fetchone()
    return {"icerik": satir["icerik"] if satir else ""}


@router.put("")
def hizli_notu_guncelle(istek: HizliNotGuncelle):
    with baglanti_al() as baglanti:
        baglanti.execute(
            """
            INSERT INTO hizli_not (id, icerik) VALUES (1, ?)
            ON CONFLICT(id) DO UPDATE SET icerik = excluded.icerik
            """,
            (istek.icerik,),
        )
    return {"ok": True}
