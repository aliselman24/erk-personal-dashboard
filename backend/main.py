from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
from auth import (
    ADMIN_KULLANICI_ADI,
    basarili_giris_sifirla,
    basarisiz_deneme_kaydet,
    hiz_siniri_kontrol,
    sifre_dogrula,
    token_olustur,
)
from database import veritabanini_baslat
from routers import (
    ai_asistan,
    aliskanliklar,
    analiz,
    ders_programi,
    etkinlikler,
    google_takvim,
    gorevler,
    gunun_ozeti,
    hizli_not,
    kaggle,
    mail,
    notlar,
    ogrenme,
    projeler,
    yer_imleri,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    veritabanini_baslat()
    yield


app = FastAPI(title="Kişisel Panom API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(gorevler.router)
app.include_router(notlar.router)
app.include_router(projeler.router)
app.include_router(etkinlikler.router)
app.include_router(aliskanliklar.router)
app.include_router(yer_imleri.router)
app.include_router(ders_programi.router)
app.include_router(ogrenme.router)
app.include_router(kaggle.router)
app.include_router(analiz.router)
app.include_router(ai_asistan.router)
app.include_router(mail.router)
app.include_router(gunun_ozeti.router)
app.include_router(hizli_not.router)
app.include_router(google_takvim.router)


class GirisIstegi(BaseModel):
    kullaniciAdi: str
    sifre: str


@app.post("/api/giris")
def giris(istek: GirisIstegi, request: Request):
    ip = request.client.host if request.client else "bilinmiyor"
    if not hiz_siniri_kontrol(ip):
        raise HTTPException(
            status_code=429, detail="Çok fazla başarısız deneme. Lütfen daha sonra tekrar deneyin."
        )
    if istek.kullaniciAdi != ADMIN_KULLANICI_ADI or not sifre_dogrula(istek.sifre):
        basarisiz_deneme_kaydet(ip)
        raise HTTPException(status_code=401, detail="Kullanıcı adı veya şifre hatalı")
    basarili_giris_sifirla(ip)
    return {"token": token_olustur()}
@app.get("/api/altin")
async def altin_fiyati_getir():
    async with httpx.AsyncClient(timeout=10) as istemci:
        try:
            # Daha güvenilir ve açık bir kaynak: Tunçgil Finans API
            yanit = await istemci.get("https://finans.truncgil.com/v3/today.json")
            
            if yanit.status_code == 200:
                veri = yanit.json()
                
                # "gram-altin" objesinin içinden "Selling" (Satış) değerini alıyoruz
                gram_altin_veri = veri.get("gram-altin", {})
                satis_str = str(gram_altin_veri.get("Selling", "0"))
                
                # Gelen metin "2.750,45" gibi olabilir. 
                # Önce noktayı (binlik ayracı) siliyoruz: "2750,45"
                satis_str = satis_str.replace(".", "")
                # Sonra virgülü (kuruş ayracı) noktaya çeviriyoruz: "2750.45"
                satis_str = satis_str.replace(",", ".")
                
                fiyat = float(satis_str)
                
                if fiyat > 0:
                    return {"gram_altin": fiyat}
        except Exception as e:
            print(f"Altın Hatası: {e}")
            
    return {"gram_altin": None}