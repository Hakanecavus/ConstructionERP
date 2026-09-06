# 🏗️ Construction ERP - Multi-Tenant İnşaat & Şantiye Yönetim Platformu

**Construction ERP**, modern şantiye yönetimi, taşeron hakedişleri, satınalma ihaleleri, İSG denetimleri, kalite kontrol (Punch List), Gantt iş programı ve malzeme/stok takibi ihtiyaçlarını tek bir monorepo mimarisinde buluşturan uçtan uca Kurumsal Kaynak Planlama (ERP) platformudur.

---

## 🚀 Öne Çıkan Özellikler & Modüller

### 📊 1. Yönetim Dashboard & Canlı İstatistikler
- Proje ve şantiye bazlı bütçe, maliyet ve metraj takibi.
- Aktif hakedişler, bekleyen malzeme talepleri ve canlı saha durum indikatörleri.

### 👷 2. Taşeron & Hakediş Yönetimi (Subcontractors)
- **Sözleşme Yönetimi:** Birim fiyatlı pozlar, hedef metrajlar, sözleşme imza tarihleri ve geçmiş tarih engelleme doğrulamaları.
- **Hakediş Hesaplama:** Standart teminat ve stopaj kesintisi oranları, KDV ve net ödenecek tutar hesaplamaları.
- **Dinamik İcmal Cetveli:** Şirket unvanı ve logosuyla yazdırılabilir / PDF çıktıları.

### 🛒 3. Satınalma & İhaleler (Procurement)
- **RFQ & İhale Yönetimi:** Saha taleplerinden hızlı ihale oluşturma, tedarikçi teklif toplama ve karşılaştırma matrisi.
- **3-Way Matching:** İrsaliye, Satınalma Siparişi (PO) ve Tedarikçi e-Faturası çapraz kontrol doğrulaması.

### 📅 4. Gantt & CPM İş Programı (Gantt)
- **Kritik Yol (CPM) Analizi:** Proje bitiş tarihini etkileyen kritik imalatların tespiti.
- **Ardışık Görev Bağlantıları:** Öncül görev ilişkileri (Predecessors) ve sürükle-bırak zaman çizelgesi.
- **Sorumlu Atama:** Canlı taşeron firma ve saha personeli atama mekanizması.

### 🤿 5. İSG & Saha Denetimi (HSE)
- Fotoğraflı ihlal ve tehlike kaydı açma, aksiyon derecelendirmeleri.
- Düzeltme bildirimleri, İSG Uzmanı onay/kapatma süreçleri ve KKD zimmet takibi.

### 📋 6. Kalite Kontrol & Punch List (Quality)
- Fotoğraflı imalat hatası/kusur (Punch) kayıtları ve taşeron atamaları.
- Beton döküm izinleri, donatı/kalıp kontrol formları.

### 📦 7. Stok, Malzeme & Depo Yönetimi (Materials & Inventory)
- Şantiye malzeme talepleri (Requisitions) ve onay akışları.
- Master ürün kataloğu ve fiziki depo stok sayım fişleri.

### 🚜 8. Makine & Ekipman Parkı (Equipment)
- Kiralık ve özmal iş makineleri, çalışma saati/sayaç takibi, periyodik bakım kayıtları.

### 🚛 9. Beton Döküm & Günlük Şantiye Raporları
- Santral irsaliye kayıtları, beton sınıfları (C25/C30/C35/C40) ve pompa döküm fişleri.
- Günlük hava durumu, puantaj ve imalat galerili şantiye raporları.

### ⚙️ 10. Dinamik RBAC Yetki & Kullanıcı Yönetimi
- Özelleştirilebilir rol matrisi (Sistem Yöneticisi, Şantiye Şefi, Satınalma Müdürü, İSG Uzmanı, Saha Mühendisi vb.).
- Kullanıcı ekleme/silme onay popup'ları ve bağımlı kullanıcı silme korumaları.

---

## 🛠️ Teknoloji Yığını (Tech Stack)

| Katman | Teknolojiler |
| :--- | :--- |
| **Web Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons |
| **Backend API** | NestJS, TypeScript, Prisma ORM, PostgreSQL |
| **Mobil Uygulama** | Flutter / Dart (iOS & Android) |
| **Güvenlik & Mimari** | Multi-tenant Subdomain Isolation, JWT Authentication, bcrypt, Dynamic RBAC |
| **Konteynerizasyon** | Docker, Docker Compose |

---

## 📂 Monorepo Proje Yapısı

```
ConstructionERP/
├── apps/
│   ├── web/              # Next.js 14 Web Uygulaması
│   ├── backend/          # NestJS & Prisma REST API Servisi
│   └── mobile/           # Flutter Mobil Uygulaması
├── docker-compose.yml     # PostgreSQL & Servis Konfigürasyonu
├── package.json          # Monorepo Bağımlılıkları ve Scriptler
└── README.md
```

---

## 🚦 Kurulum & Çalıştırma

### Gereksinimler
- Node.js (v18+)
- npm / pnpm
- Docker & Docker Compose *(Opsiyonel - PostgreSQL için)*

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/Hakanecavus/ConstructionERP.git
cd ConstructionERP
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Veritabanını Başlatın (Docker ile)
```bash
docker-compose up -d
```

### 4. Backend Servisini Çalıştırın
```bash
cd apps/backend
npx prisma db push
npm run start:dev
```

### 5. Web Uygulamasını Çalıştırın
```bash
cd apps/web
npm run dev
```

Web uygulaması `http://localhost:3000` (veya `http://app.localhost:3000`) adresinde yayına başlayacaktır.

---

## 📝 Lisans & Telif Hakkı

© 2026 Çavuş İnşaat & Antigravity. Tüm hakları saklıdır. Private repository.
