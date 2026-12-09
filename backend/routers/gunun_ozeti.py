from datetime import datetime, timezone
import httpx
from fastapi import APIRouter, Depends
from auth import giris_gerekli
from database import baglanti_al

# ARTIK OPENAI DEĞİL, GEMINI BİLGİLERİNİ ÇAĞIRIYORUZ
from routers.ai_asistan import MODEL, GEMINI_ANAHTAR 

from routers.mail import gecerli_erisim_tokeni_al
from routers.google_takvim import TAKVIM_API, olayi_donustur

router = APIRouter(
    prefix="/api/gunun-ozeti", tags=["gunun-ozeti"], dependencies=[Depends(giris_gerekli)]
)

@router.get("")
async def gunun_ozeti(lat: float = 41.0082, lon: float = 28.9784):
    bugun_tarih = datetime.now(timezone.utc).date().isoformat()
    bugun_str = bugun_tarih 
    
    # 1. Yerel (SQLite) Etkinlikleri Al
    with baglanti_al() as baglanti:
        yerel_etkinlikler_db = baglanti.execute(
            "SELECT baslik, saat FROM etkinlikler WHERE tarih = ?", (bugun_str,)
        ).fetchall()
        
        tum_etkinlikler = [{"baslik": e["baslik"], "saat": e["saat"]} for e in yerel_etkinlikler_db]
        
        mail_bagli = (
            baglanti.execute("SELECT id FROM mail_baglantisi WHERE id = 1").fetchone() is not None
        )

    # 2. Google Takvim Etkinliklerini Al 
    if mail_bagli:
        try:
            erisim_tokeni = await gecerli_erisim_tokeni_al()
            time_min = f"{bugun_str}T00:00:00Z"
            time_max = f"{bugun_str}T23:59:59Z"
            
            async with httpx.AsyncClient(timeout=15) as istemci:
                takvim_yaniti = await istemci.get(
                    TAKVIM_API,
                    headers={"Authorization": f"Bearer {erisim_tokeni}"},
                    params={
                        "timeMin": time_min,
                        "timeMax": time_max,
                        "singleEvents": "true",
                        "orderBy": "startTime",
                        "maxResults": 10,
                    },
                )
                
            if takvim_yaniti.status_code == 200:
                olaylar = takvim_yaniti.json().get("items", [])
                donusturulenler = [olayi_donustur(olay) for olay in olaylar]
                
                for olay in donusturulenler:
                    if olay is not None:
                        tum_etkinlikler.append({"baslik": olay["baslik"], "saat": olay.get("saat")})
            else:
                print(f"GOOGLE TAKVİM HATASI: {takvim_yaniti.status_code} - {takvim_yaniti.text}")
                
        except Exception as e:
            print(f"GÜNÜN ÖZETİ KOD ÇÖKMESİ: {e}")

    # 3. Hava Durumu ve Döviz
    async with httpx.AsyncClient(timeout=15) as istemci:
        hava_yaniti = await istemci.get(
            "https://api.open-meteo.com/v1/forecast",
            params={"latitude": lat, "longitude": lon, "current": "temperature_2m,weather_code"},
        )
        hava = hava_yaniti.json().get("current", {}) if hava_yaniti.status_code == 200 else {}

        usd_yaniti = await istemci.get(
            "https://api.frankfurter.dev/v1/latest", params={"from": "USD", "to": "TRY"}
        )
        usd_try = usd_yaniti.json()["rates"]["TRY"] if usd_yaniti.status_code == 200 else None

    # 4. Mailler
    okunmamis_mail_sayisi = None
    if mail_bagli:
        try:
            erisim_tokeni = await gecerli_erisim_tokeni_al()
            async with httpx.AsyncClient(timeout=15) as istemci:
                yanit = await istemci.get(
                    "https://gmail.googleapis.com/gmail/v1/users/me/messages",
                    headers={"Authorization": f"Bearer {erisim_tokeni}"},
                    params={"labelIds": ["INBOX", "UNREAD"], "maxResults": 1},
                )
            if yanit.status_code == 200:
                okunmamis_mail_sayisi = yanit.json().get("resultSizeEstimate")
        except Exception:
            okunmamis_mail_sayisi = None

    # 5. Özeti Oluştur
    baglam_parcalari = []
    if tum_etkinlikler:
        baglam_parcalari.append(
            "Bugünkü etkinlikler: "
            + ", ".join(
                e["baslik"] + (f" ({e['saat']})" if e["saat"] else "") for e in tum_etkinlikler
            )
        )
    else:
        baglam_parcalari.append("Bugün planlanmış bir etkinlik yok.")

    if hava:
        baglam_parcalari.append(f"Hava sıcaklığı {round(hava.get('temperature_2m', 0))} derece.")
    if usd_try:
        baglam_parcalari.append(f"1 USD = {usd_try:.2f} TL.")
    if okunmamis_mail_sayisi is not None:
        baglam_parcalari.append(f"{okunmamis_mail_sayisi} okunmamış mail var.")

    baglam = " ".join(baglam_parcalari)

    # API Anahtarı yoksa düz metin döner
    if not GEMINI_ANAHTAR:
        return {"ozet": baglam}

    # 6. GEMINI İLE YARATICI ÖZET OLUŞTURMA
    # v1beta yerine v1 kullanıyoruz
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={GEMINI_ANAHTAR}"
    
    # Sistem talimatını direkt metnin başına ekliyoruz (Her modelde %100 çalışır)
    istek_metni = "Sen kısa günlük özet üreten bir asistansın. Verilen bilgileri tek, akıcı bir Türkçe cümlede özetle. Selamlama ekleme, doğrudan özete gir.\n\nBilgiler: " + baglam

    veri_govdesi = {
        "contents": [{"role": "user", "parts": [{"text": istek_metni}]}],
        "generationConfig": {"temperature": 0.5}
    }

    async with httpx.AsyncClient(timeout=30) as istemci:
        yanit = await istemci.post(url, json=veri_govdesi)

    if yanit.status_code != 200:
        print("Gemini Özet Hatası:", yanit.text)
        return {"ozet": baglam}

    try:
        veri = yanit.json()
        ozet_metni = veri["candidates"][0]["content"]["parts"][0]["text"]
        return {"ozet": ozet_metni.strip()} 
    except (KeyError, IndexError):
        return {"ozet": baglam}

    