# Nexus Prompt Studio & Documentation Platform

Nexus Prompt Studio, yapay zeka modelleri (Midjourney, DALL-E, ChatGPT, Claude vb.) için optimize edilmiş görsel ve kodlama promptları üreten, bunları kalıcı olarak saklayan ve dinamik bir dokümantasyon modülüne sahip olan full-stack bir web uygulamasıdır.

## 🚀 Teknolojiler
Bu proje, hafif, hızlı ve modern web standartlarına uygun olarak aşağıdaki teknoloji yığını ile geliştirilmiştir:

- **Backend:** Node.js, Express.js
- **Veritabanı:** SQLite (`sqlite3`)
- **Frontend:** HTML5, CSS3 (Vercel Style animasyonlar), Vanilla JavaScript (Esnek DOM yönetimi ve Fetch API)

## 🌟 Özellikler
- **Görsel Prompt Sihirbazı:** Konu, stil, ışık ve kompozisyon parametrelerini birleştirerek otomatik olarak yüksek kaliteli (8K, masterpiece) görsel türetme promptları hazırlar.
- **Kod Prompt Sihirbazı:** Refactor, debug, optimize, test ve review gibi teknik görevlere göre yapılandırılmış uzman seviyesinde sistem promptları kurgular.
- **Kalıcı Veri Yönetimi (CRUD):** Üretilen promptlar arka planda SQLite veritabanına kaydedilir, listelenir ve tek tıkla toplu olarak silinebilir.
- **Dinamik Dokümantasyon Sistemi:** Sol menüden seçilen makaleye göre ortadaki içerik değişirken, sağ taraftaki "Bu Sayfada" (Table of Contents - TOC) indeksi makale içindeki `<h2>` başlıklarına göre otomatik ve dinamik olarak inşa edilir.
- **Tek Tıkla Kopyalama:** Üretilen promptlar veya dokümantasyondaki kod blokları, Clipboard API kullanılarak anında panoya kopyalanır ve kullanıcıya görsel geri bildirim verilir.

## 📦 Kurulum ve Çalıştırma

Projeyi yerel bilgisayarınızda çalıştırmak için aşağıdaki adımları takip edin:

### 1. Gereksinimler
Bilgisayarınızda [Node.js](https://nodejs.org/) kurulu olmalıdır.

### 2. Projeyi Klonlayın veya İndirin
```bash
git clone [https://github.com/nexus-prompt-generator.git](https://github.com/melikebym/nexus-prompt-generator.git)
cd nexus-prompt-generator