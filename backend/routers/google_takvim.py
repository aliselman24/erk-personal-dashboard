from datetime import datetime, timedelta

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli
from routers.mail import gecerli_erisim_tokeni_al

router = APIRouter(
    prefix="/api/google-takvim", tags=["google-takvim"], dependencies=[Depends(giris_gerekli)]
)

TAKVIM_API = "https://www.googleapis.com/calendar/v3/calendars/primary/events"


def olayi_donustur(olay: dict) -> dict | None:
    baslangic = olay.get("start", {})
    if "date" in baslangic:
        tarih = baslangic["date"]
        saat = None
    elif "dateTime" in baslangic:
        tarih = baslangic["dateTime"][:10]
        saat = baslangic["dateTime"][11:16]
    else:
        return None

    return {
        "id": olay["id"],
        "baslik": olay.get("summary", "(başlıksız)"),
        "tarih": tarih,
        "saat": saat,
        "kaynak": "google",
    }


@router.get("/etkinlikler")
async def etkinlikleri_listele(baslangic: str, bitis: str):
    erisim_tokeni = await gecerli_erisim_tokeni_al()

    time_min = f"{baslangic}T00:00:00Z"
    time_max = f"{bitis}T23:59:59Z"

    async with httpx.AsyncClient(timeout=15) as istemci:
        yanit = await istemci.get(
            TAKVIM_API,
            headers={"Authorization": f"Bearer {erisim_tokeni}"},
            params={
                "timeMin": time_min,
                "timeMax": time_max,
                "singleEvents": "true",
                "orderBy": "startTime",
                "maxResults": 250,
            },
        )

    # İŞTE BURAYI DEĞİŞTİRDİK: Google'ın asıl hatasını yakalayıp ekrana ve terminale bastırıyoruz!
    if yanit.status_code != 200:
        hata_mesaji = f"Google Takvim Hatası: {yanit.status_code} - {yanit.text}"
        print(hata_mesaji) # Terminalde görmek için
        raise HTTPException(status_code=502, detail=hata_mesaji)

    olaylar = yanit.json().get("items", [])
    donusturulenler = [olayi_donustur(olay) for olay in olaylar]
    return [olay for olay in donusturulenler if olay is not None]


class GoogleEtkinlikOlustur(BaseModel):
    baslik: str
    tarih: str
    saat: str | None = None


@router.post("/etkinlikler", status_code=201)
async def etkinlik_ekle(istek: GoogleEtkinlikOlustur):
    baslik = istek.baslik.strip()
    if not baslik:
        raise HTTPException(status_code=400, detail="Etkinlik başlığı boş olamaz")

    erisim_tokeni = await gecerli_erisim_tokeni_al()

    if istek.saat:
        baslangic_saati = datetime.fromisoformat(f"{istek.tarih}T{istek.saat}:00")
        bitis_saati = baslangic_saati + timedelta(hours=1)
        govde = {
            "summary": baslik,
            "start": {
                "dateTime": baslangic_saati.isoformat(),
                "timeZone": "Europe/Istanbul" # İŞTE GOOGLE'IN İSTEDİĞİ BİLGİ
            },
            "end": {
                "dateTime": bitis_saati.isoformat(),
                "timeZone": "Europe/Istanbul" # İŞTE GOOGLE'IN İSTEDİĞİ BİLGİ
            },
        }
    else:
        ertesi_gun = (datetime.fromisoformat(istek.tarih) + timedelta(days=1)).date().isoformat()
        govde = {
            "summary": baslik,
            "start": {"date": istek.tarih},
            "end": {"date": ertesi_gun},
        }

    async with httpx.AsyncClient(timeout=15) as istemci:
        yanit = await istemci.post(
            TAKVIM_API,
            headers={"Authorization": f"Bearer {erisim_tokeni}"},
            json=govde,
        )

    if yanit.status_code not in (200, 201):
        raise HTTPException(status_code=502, detail="Etkinlik oluşturulamadı")

    return olayi_donustur(yanit.json())


@router.delete("/etkinlikler/{etkinlik_id}", status_code=204)
async def etkinlik_sil(etkinlik_id: str):
    erisim_tokeni = await gecerli_erisim_tokeni_al()

    async with httpx.AsyncClient(timeout=15) as istemci:
        yanit = await istemci.delete(
            f"{TAKVIM_API}/{etkinlik_id}",
            headers={"Authorization": f"Bearer {erisim_tokeni}"},
        )

    if yanit.status_code not in (200, 204):
        raise HTTPException(status_code=502, detail="Etkinlik silinemedi")
