# 🖥️ Kişisel Panom (ERK Personal Dashboard)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-43-47848F?style=flat-square&logo=electron&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=flat-square&logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/Veritabanı-SQLite-0F766E?style=flat-square&logo=sqlite&logoColor=white)
![Gemini AI](https://img.shields.io/badge/AI-Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white)
![Lisans](https://img.shields.io/badge/Lisans-MIT-17365D?style=flat-square)

## 📝 Proje Hakkında

**Kişisel Panom**, günlük üretkenliği, akademik takibi ve geliştirici araçlarını tek bir çatı altında toplayan **React 19 + FastAPI + Electron** tabanlı tam kapsamlı (full-stack) kişisel kontrol paneli ve masaüstü uygulamasıdır.

Web tarayıcısı üzerinden veya Electron ile masaüstü uygulaması olarak çalıştırılabilir; yerel SQLite veritabanı üzerinde çalışırken Google Gemini, Gmail, Google Takvim, GitHub ve Kaggle servisleriyle entegre olur.

## ✨ Özellikler

- **Ana Sayfa Widget'ları:** Canlı saat, Open-Meteo hava durumu, güncel döviz ve gram altın takibi, AI destekli günün özeti, mini takvim, hızlı not ve zihin boşaltma havuzu.
- **Üretkenlik ve Akademik Takip:**
  - Yapılacaklar listesi, notlar, proje takibi ve yer imleri yönetimi
  - Pomodoro zamanlayıcısı ve günlük alışkanlık (habit) takibi
  - Ders programı ve öğrenme ilerlemesi modülleri
  - Yerel ve Google Takvim ile senkronize etkinlik yönetimi
- **Geliştirici ve Veri Araçları:**
  - **GitHub Paneli:** Profil istatistikleri, dil dağılımı ve son etkinlik akışı
  - **Kaggle Paneli:** Dataset ve notebook/kernel özetleri
  - **Geliştirici Araçları & Kodlama Pratiği:** Günlük geliştirici yardımcıları ve pratik modülleri
  - **Kişisel Veri Analizi & Haberler:** Üretkenlik analizleri ve güncel akışlar
- **Entegrasyonlar ve Güvenlik:**
  - **Gemini AI Asistan & Günün Özeti:** Sayfa içi sohbet asistanı ve etkinlik/hava/döviz/mail verilerinden üretilen günlük özet
  - **Gmail & Google Takvim (OAuth2):** Gelen kutusu özeti, e-posta okuma ve takvim etkinliği ekleme/silme
  - **Kimlik Doğrulama:** `bcrypt` ile şifre hashleme, JWT oturum yönetimi ve IP bazlı giriş hız sınırlaması (rate limiting)

## 🛠️ Teknolojiler

| Katman | Teknolojiler |
| --- | --- |
| **Ön Yüz (Frontend)** | React 19, React Router 7, Vite 8 |
| **Masaüstü** | Electron 43, Electron Builder (NSIS `.exe` paketleme) |
| **Arka Yüz (Backend)** | FastAPI, Uvicorn, Python 3, `httpx`, `pandas` |
| **Veritabanı ve Güvenlik** | SQLite (`panom.db`), `bcrypt`, `PyJWT`, `python-dotenv` |

## 📁 Proje Yapısı

```text
erk-personal-dashboard/
├── backend/
│   ├── routers/               # FastAPI modül rotaları (ai_asistan, mail, google_takvim, gorevler, vb.)
│   ├── .env.example           # Örnek ortam değişkenleri şablonu
│   ├── auth.py                # bcrypt + JWT kimlik doğrulama ve hız sınırı
│   ├── database.py            # SQLite şema oluşturma ve bağlantı yönetimi
│   ├── kurulum.py             # İlk kullanıcı ve JWT anahtarı oluşturma aracı
│   ├── main.py                # FastAPI uygulama giriş noktası
│   └── requirements.txt       # Python bağımlılıkları
├── public/                    # Statik ikon ve görseller
├── src/
│   ├── components/            # Menü, AI Asistan, Mail paneli ve dashboard widget'ları
│   ├── pages/                 # Uygulama sayfaları (Anasayfa, Takvim, Pomodoro, GitHub, Kaggle, vb.)
│   ├── styles/                # Ortak stil dosyaları
│   ├── utils/                 # API istemcisi ve yardımcı modüller
│   ├── App.jsx
│   └── main.jsx
├── electron-main.cjs          # Electron ana süreç yapılandırması
├── Panom.vbs                  # Windows için arka planda tek tık başlatıcı
├── package.json
├── vite.config.js
├── .gitignore
├── LICENSE
└── README.md
```

## 🚀 Kurulum ve Çalıştırma

Uygulamanın çalışması için hem Backend (FastAPI) hem de Frontend (Vite / Electron) tarafının başlatılması gerekir.

### 1. Depoyu Klonlayın

```bash
git clone https://github.com/aliselman24/erk-personal-dashboard.git
cd erk-personal-dashboard
```

### 2. Backend Kurulumu (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\python.exe kurulum.py
```

`kurulum.py` çalıştırıldığında `backend/.env` dosyası temel kimlik doğrulama ayarlarıyla oluşturulur. İsteğe bağlı harici servis entegrasyonları için `backend/.env.example` dosyasını referans alarak şu anahtarları ekleyebilirsiniz:
- `GEMINI_API_ANAHTARI` — Yapay zeka asistanı ve günün özeti için
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Gmail ve Google Takvim OAuth2 bağlantısı için
- `KAGGLE_KULLANICI_ADI` / `KAGGLE_API_ANAHTARI` — Kaggle paneli için

Ardından API sunucusunu başlatın:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 3. Frontend Kurulumu (React + Vite)

Proje kök dizininde:

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` adresinden erişebilirsiniz.

### 4. Masaüstü Uygulaması (Electron)

Geliştirme modunda Electron penceresini açmak için:

```bash
npm run electron:dev
```

Windows kurulum paketi (`.exe`) üretmek için:

```bash
npm run build:exe
```

*(Windows üzerinde arka planda tüm servisleri tek tıkla başlatmak için `Panom.vbs` dosyası da kullanılabilir.)*

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
