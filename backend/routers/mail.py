import base64
import os
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse

from auth import giris_gerekli, token_dogrula
from database import baglanti_al

router = APIRouter(prefix="/api/mail", tags=["mail"])

GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET")
YONLENDIRME_URI = "http://localhost:8000/api/mail/geri-cagirma"
ON_YUZ_ADRESI = "http://localhost:5173"
KAPSAM = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.events"


@router.get("/baglan")
def baglan(token: str):
    if not token_dogrula(token):
        raise HTTPException(status_code=401, detail="Giriş gerekli")
    parametreler = urlencode(
        {
            "client_id": GOOGLE_CLIENT_ID,
            "redirect_uri": YONLENDIRME_URI,
            "response_type": "code",
            "scope": KAPSAM,
            "access_type": "offline",
            "prompt": "consent",
        }
    )
    return RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{parametreler}")


@router.get("/geri-cagirma")
async def geri_cagirma(code: str | None = None, error: str | None = None):
    if error or not code:
        return RedirectResponse(f"{ON_YUZ_ADRESI}/mail?hata=1")

    async with httpx.AsyncClient(timeout=15) as istemci:
        yanit = await istemci.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": YONLENDIRME_URI,
                "grant_type": "authorization_code",
            },
        )

    if yanit.status_code != 200:
        return RedirectResponse(f"{ON_YUZ_ADRESI}/mail?hata=1")

    veri = yanit.json()
    suresi_dolma = (datetime.now(timezone.utc) + timedelta(seconds=veri["expires_in"])).isoformat()

    with baglanti_al() as baglanti:
        baglanti.execute(
            """
            INSERT INTO mail_baglantisi (id, access_token, refresh_token, suresi_dolma)
            VALUES (1, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                access_token = excluded.access_token,
                refresh_token = COALESCE(excluded.refresh_token, mail_baglantisi.refresh_token),
                suresi_dolma = excluded.suresi_dolma
            """,
            (veri["access_token"], veri.get("refresh_token"), suresi_dolma),
        )

    return RedirectResponse(f"{ON_YUZ_ADRESI}/mail?bagli=1")


async def gecerli_erisim_tokeni_al() -> str:
    with baglanti_al() as baglanti:
        satir = baglanti.execute("SELECT * FROM mail_baglantisi WHERE id = 1").fetchone()

    if satir is None:
        raise HTTPException(status_code=428, detail="Gmail hesabı bağlı değil")

    suresi_dolma = datetime.fromisoformat(satir["suresi_dolma"])
    if datetime.now(timezone.utc) < suresi_dolma - timedelta(seconds=60):
        return satir["access_token"]

    async with httpx.AsyncClient(timeout=15) as istemci:
        yanit = await istemci.post(
            "https://oauth2.googleapis.com/token",
            data={
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "refresh_token": satir["refresh_token"],
                "grant_type": "refresh_token",
            },
        )

    if yanit.status_code != 200:
        raise HTTPException(status_code=502, detail="Gmail oturumu yenilenemedi")

    veri = yanit.json()
    yeni_suresi_dolma = (datetime.now(timezone.utc) + timedelta(seconds=veri["expires_in"])).isoformat()
    with baglanti_al() as baglanti:
        baglanti.execute(
            "UPDATE mail_baglantisi SET access_token = ?, suresi_dolma = ? WHERE id = 1",
            (veri["access_token"], yeni_suresi_dolma),
        )
    return veri["access_token"]


@router.get("/baglanti-durumu", dependencies=[Depends(giris_gerekli)])
def baglanti_durumu():
    with baglanti_al() as baglanti:
        satir = baglanti.execute("SELECT id FROM mail_baglantisi WHERE id = 1").fetchone()
    return {"bagli": satir is not None}


@router.delete("/baglanti", dependencies=[Depends(giris_gerekli)])
def baglantiyi_kes():
    with baglanti_al() as baglanti:
        baglanti.execute("DELETE FROM mail_baglantisi WHERE id = 1")
    return {"ok": True}


@router.get("/son-mailler", dependencies=[Depends(giris_gerekli)])
async def son_mailler():
    erisim_tokeni = await gecerli_erisim_tokeni_al()
    basliklar = {"Authorization": f"Bearer {erisim_tokeni}"}

    async with httpx.AsyncClient(timeout=15) as istemci:
        liste_yaniti = await istemci.get(
            "https://gmail.googleapis.com/gmail/v1/users/me/messages",
            headers=basliklar,
            params={"maxResults": 8, "labelIds": "INBOX"},
        )
        if liste_yaniti.status_code != 200:
            raise HTTPException(status_code=502, detail="Mail listesi alınamadı")

        mesaj_idleri = [m["id"] for m in liste_yaniti.json().get("messages", [])]

        mailler = []
        for mesaj_id in mesaj_idleri:
            detay_yaniti = await istemci.get(
                f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{mesaj_id}",
                headers=basliklar,
                params={"format": "metadata", "metadataHeaders": ["From", "Subject", "Date"]},
            )
            if detay_yaniti.status_code != 200:
                continue
            detay = detay_yaniti.json()
            baslik_sozlugu = {b["name"]: b["value"] for b in detay["payload"]["headers"]}
            mailler.append(
                {
                    "id": mesaj_id,
                    "kimden": baslik_sozlugu.get("From", ""),
                    "konu": baslik_sozlugu.get("Subject", "(konu yok)"),
                    "tarih": baslik_sozlugu.get("Date", ""),
                    "ozet": detay.get("snippet", ""),
                    "okunmadi": "UNREAD" in detay.get("labelIds", []),
                }
            )

    return mailler


def govdeyi_cikar(parca: dict, hedef_tip: str) -> str | None:
    if parca.get("mimeType") == hedef_tip and parca.get("body", {}).get("data"):
        return parca["body"]["data"]
    for alt_parca in parca.get("parts", []):
        sonuc = govdeyi_cikar(alt_parca, hedef_tip)
        if sonuc:
            return sonuc
    return None


def base64url_coz(veri: str) -> str:
    dolgu = "=" * (-len(veri) % 4)
    return base64.urlsafe_b64decode(veri + dolgu).decode("utf-8", errors="replace")


@router.get("/mesaj/{mesaj_id}", dependencies=[Depends(giris_gerekli)])
async def mesaj_detayi(mesaj_id: str):
    erisim_tokeni = await gecerli_erisim_tokeni_al()

    async with httpx.AsyncClient(timeout=15) as istemci:
        yanit = await istemci.get(
            f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{mesaj_id}",
            headers={"Authorization": f"Bearer {erisim_tokeni}"},
            params={"format": "full"},
        )

    if yanit.status_code != 200:
        raise HTTPException(status_code=502, detail="Mail alınamadı")

    detay = yanit.json()
    baslik_sozlugu = {b["name"]: b["value"] for b in detay["payload"]["headers"]}

    html_verisi = govdeyi_cikar(detay["payload"], "text/html")
    duz_metin_verisi = govdeyi_cikar(detay["payload"], "text/plain")

    return {
        "id": mesaj_id,
        "kimden": baslik_sozlugu.get("From", ""),
        "kime": baslik_sozlugu.get("To", ""),
        "konu": baslik_sozlugu.get("Subject", "(konu yok)"),
        "tarih": baslik_sozlugu.get("Date", ""),
        "html": base64url_coz(html_verisi) if html_verisi else None,
        "duzMetin": base64url_coz(duz_metin_verisi) if duz_metin_verisi else None,
    }
