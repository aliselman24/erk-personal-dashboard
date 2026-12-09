import os
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import giris_gerekli

router = APIRouter(
    prefix="/api/ai-asistan", tags=["ai-asistan"], dependencies=[Depends(giris_gerekli)]
)

GEMINI_ANAHTAR = os.environ.get("GEMINI_API_ANAHTARI")
# Standart modeli kullanıyoruz

MODEL = "gemini-3.5-flash"

SISTEM_MESAJI = (
    "Sen Kişisel Panom adlı kişisel dashboard uygulamasının içine gömülü bir yapay zeka "
    "asistanısın. Kısa, net ve Türkçe yanıtlar ver. Kod açıklama, metin özetleme ve genel sorularda yardımcı ol."
)

class Mesaj(BaseModel):
    rol: str 
    icerik: str

class SohbetIstegi(BaseModel):
    mesajlar: list[Mesaj]

@router.post("/sohbet")
async def sohbet(istek: SohbetIstegi):
    if not GEMINI_ANAHTAR:
        raise HTTPException(status_code=503, detail="Gemini API anahtarı yapılandırılmamış")

    gemini_mesajlari = []
    ilk_mesaj = True
    
    for m in istek.mesajlar[-20:]:
        rol = "model" if m.rol == "assistant" else "user"
        icerik = m.icerik
        
        # KURŞUN GEÇİRMEZ TAKTİK: Sistem komutunu %100 uyumluluk için ilk mesajın içine gizliyoruz
        if ilk_mesaj and rol == "user":
            icerik = f"[Sistem Talimatı: {SISTEM_MESAJI}]\n\nKullanıcı: {icerik}"
            ilk_mesaj = False
            
        gemini_mesajlari.append({
            "role": rol,
            "parts": [{"text": icerik}]
        })

    # v1beta (deneme) yerine v1 (kararlı) sürümü kullanıyoruz
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={GEMINI_ANAHTAR}"

    veri_govdesi = {
        "contents": gemini_mesajlari,
        "generationConfig": {"temperature": 0.6}
    }

    async with httpx.AsyncClient(timeout=30) as istemci:
        yanit = await istemci.post(url, json=veri_govdesi)

    if yanit.status_code != 200:
        print("Gemini Hatası:", yanit.text)
        raise HTTPException(status_code=502, detail="AI yanıtı alınamadı")

    try:
        veri = yanit.json()
        cevap = veri["candidates"][0]["content"]["parts"][0]["text"]
        return {"yanit": cevap}
    except (KeyError, IndexError):
        raise HTTPException(status_code=502, detail="AI yanıtı anlaşılamadı")