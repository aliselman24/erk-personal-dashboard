import sqlite3
from pathlib import Path

DB_YOLU = Path(__file__).parent / "panom.db"


def baglanti_al():
    baglanti = sqlite3.connect(DB_YOLU)
    baglanti.row_factory = sqlite3.Row
    return baglanti


def veritabanini_baslat():
    with baglanti_al() as baglanti:
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS gorevler (
                id TEXT PRIMARY KEY,
                metin TEXT NOT NULL,
                tamamlandi INTEGER NOT NULL DEFAULT 0,
                olusturulma TEXT NOT NULL,
                tamamlanma_tarihi TEXT
            )
            """
        )
        mevcut_kolonlar = [
            satir["name"] for satir in baglanti.execute("PRAGMA table_info(gorevler)").fetchall()
        ]
        if "tamamlanma_tarihi" not in mevcut_kolonlar:
            baglanti.execute("ALTER TABLE gorevler ADD COLUMN tamamlanma_tarihi TEXT")
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS notlar (
                id TEXT PRIMARY KEY,
                metin TEXT NOT NULL,
                tarih TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS projeler (
                id TEXT PRIMARY KEY,
                ad TEXT NOT NULL,
                aciklama TEXT NOT NULL DEFAULT '',
                durum TEXT NOT NULL DEFAULT 'Planlanıyor',
                olusturulma TEXT NOT NULL,
                son_tarih TEXT
            )
            """
        )
        mevcut_proje_kolonlari = [
            satir["name"] for satir in baglanti.execute("PRAGMA table_info(projeler)").fetchall()
        ]
        if "son_tarih" not in mevcut_proje_kolonlari:
            baglanti.execute("ALTER TABLE projeler ADD COLUMN son_tarih TEXT")
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS etkinlikler (
                id TEXT PRIMARY KEY,
                baslik TEXT NOT NULL,
                tarih TEXT NOT NULL,
                saat TEXT,
                olusturulma TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS aliskanliklar (
                id TEXT PRIMARY KEY,
                ad TEXT NOT NULL,
                tamamlanan_tarihler TEXT NOT NULL DEFAULT '[]',
                olusturulma TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS yer_imleri (
                id TEXT PRIMARY KEY,
                baslik TEXT NOT NULL,
                url TEXT NOT NULL,
                etiket TEXT NOT NULL DEFAULT '',
                olusturulma TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS ders_programi (
                id TEXT PRIMARY KEY,
                ders TEXT NOT NULL,
                gun TEXT NOT NULL,
                baslangic TEXT NOT NULL,
                bitis TEXT NOT NULL,
                olusturulma TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS teslimler (
                id TEXT PRIMARY KEY,
                baslik TEXT NOT NULL,
                tarih TEXT NOT NULL,
                olusturulma TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS ogrenme_ilerlemeleri (
                id TEXT PRIMARY KEY,
                ad TEXT NOT NULL,
                yuzde INTEGER NOT NULL DEFAULT 0,
                olusturulma TEXT NOT NULL
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS mail_baglantisi (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                access_token TEXT,
                refresh_token TEXT,
                suresi_dolma TEXT
            )
            """
        )
        baglanti.execute(
            """
            CREATE TABLE IF NOT EXISTS hizli_not (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                icerik TEXT NOT NULL DEFAULT ''
            )
            """
        )
