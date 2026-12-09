import os

import httpx
from fastapi import APIRouter, Depends, HTTPException

from auth import giris_gerekli

router = APIRouter(prefix="/api/kaggle", tags=["kaggle"], dependencies=[Depends(giris_gerekli)])

KAGGLE_KULLANICI = os.environ.get("KAGGLE_KULLANICI_ADI")
KAGGLE_ANAHTAR = os.environ.get("KAGGLE_API_ANAHTARI")


async def kaggle_istek(yol: str, parametreler: dict):
    if not KAGGLE_KULLANICI or not KAGGLE_ANAHTAR:
        raise HTTPException(status_code=503, detail="Kaggle API anahtarı yapılandırılmamış")
    basliklar = {"Authorization": f"Bearer {KAGGLE_ANAHTAR}"}
    async with httpx.AsyncClient(headers=basliklar, timeout=10) as istemci:
        yanit = await istemci.get(f"https://www.kaggle.com/api/v1{yol}", params=parametreler)
        if yanit.status_code != 200:
            raise HTTPException(status_code=502, detail="Kaggle verisi alınamadı")
        return yanit.json()


@router.get("/ozet")
async def kaggle_ozeti():
    datasetler = await kaggle_istek("/datasets/list", {"user": KAGGLE_KULLANICI})
    kerneller = await kaggle_istek("/kernels/list", {"user": KAGGLE_KULLANICI})
    return {"datasetler": datasetler, "kerneller": kerneller}
