import argparse
import getpass
import secrets
import string
from pathlib import Path

import bcrypt


def rastgele_sifre_uret(uzunluk: int = 16) -> str:
    alfabe = string.ascii_letters + string.digits
    return "".join(secrets.choice(alfabe) for _ in range(uzunluk))


def calistir() -> None:
    ayristirici = argparse.ArgumentParser(description="Kişisel Panom - giriş bilgisi kurulumu")
    ayristirici.add_argument("--kullanici", help="Kullanıcı adı")
    ayristirici.add_argument("--sifre", help="Şifre (verilmezse sorulur)")
    ayristirici.add_argument(
        "--otomatik-sifre",
        action="store_true",
        help="Rastgele güçlü bir şifre üretir ve ekrana yazdırır",
    )
    args = ayristirici.parse_args()

    kullanici_adi = args.kullanici or input("Kullanıcı adı: ").strip()

    if args.sifre:
        sifre = args.sifre
    elif args.otomatik_sifre:
        sifre = rastgele_sifre_uret()
        print(f"Otomatik oluşturulan şifre: {sifre}")
    else:
        sifre = getpass.getpass("Şifre: ")
        sifre_tekrar = getpass.getpass("Şifre (tekrar): ")
        if sifre != sifre_tekrar:
            print("Şifreler eşleşmiyor.")
            return

    if len(sifre) < 6:
        print("Şifre en az 6 karakter olmalı.")
        return

    sifre_hash = bcrypt.hashpw(sifre.encode(), bcrypt.gensalt()).decode()
    jwt_anahtar = secrets.token_hex(32)

    env_yolu = Path(__file__).parent / ".env"
    env_yolu.write_text(
        f"ADMIN_KULLANICI_ADI={kullanici_adi}\n"
        f"ADMIN_SIFRE_HASH={sifre_hash}\n"
        f"JWT_GIZLI_ANAHTAR={jwt_anahtar}\n",
        encoding="utf-8",
    )
    print(f".env dosyası oluşturuldu: {env_yolu}")
    print("Bu dosyayı kimseyle paylaşma ve versiyon kontrolüne ekleme.")


if __name__ == "__main__":
    calistir()
