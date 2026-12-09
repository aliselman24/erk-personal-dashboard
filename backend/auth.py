import os
import time
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import Header, HTTPException, status

load_dotenv()

ADMIN_KULLANICI_ADI = os.environ["ADMIN_KULLANICI_ADI"]
ADMIN_SIFRE_HASH = os.environ["ADMIN_SIFRE_HASH"]
GIZLI_ANAHTAR = os.environ["JWT_GIZLI_ANAHTAR"]

TOKEN_SURESI_DAKIKA = 60 * 24 * 7  # 7 gün

MAKS_DENEME = 5
PENCERE_SANIYE = 15 * 60
_basarisiz_denemeler: dict[str, list[float]] = {}


def hiz_siniri_kontrol(ip: str) -> bool:
    simdi = time.time()
    denemeler = [t for t in _basarisiz_denemeler.get(ip, []) if simdi - t < PENCERE_SANIYE]
    _basarisiz_denemeler[ip] = denemeler
    return len(denemeler) < MAKS_DENEME


def basarisiz_deneme_kaydet(ip: str) -> None:
    _basarisiz_denemeler.setdefault(ip, []).append(time.time())


def basarili_giris_sifirla(ip: str) -> None:
    _basarisiz_denemeler.pop(ip, None)


def sifre_dogrula(sifre: str) -> bool:
    return bcrypt.checkpw(sifre.encode(), ADMIN_SIFRE_HASH.encode())


def token_olustur() -> str:
    simdi = datetime.now(timezone.utc)
    yuk = {
        "sub": ADMIN_KULLANICI_ADI,
        "iat": simdi,
        "exp": simdi + timedelta(minutes=TOKEN_SURESI_DAKIKA),
    }
    return jwt.encode(yuk, GIZLI_ANAHTAR, algorithm="HS256")


def token_dogrula(token: str) -> bool:
    try:
        jwt.decode(token, GIZLI_ANAHTAR, algorithms=["HS256"])
        return True
    except jwt.PyJWTError:
        return False


def giris_gerekli(authorization: str | None = Header(default=None)) -> None:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Giriş gerekli")
    token = authorization.removeprefix("Bearer ")
    if not token_dogrula(token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Geçersiz veya süresi dolmuş oturum"
        )
