// Express modülünü projeye dahil ediyoruz. Web sunucusu oluşturmamızı sağlar.
const express = require('express');
// SQLite veritabanı modülünü dahil ediyoruz. Verileri kalıcı olarak saklamak için kullanılır.
const sqlite3 = require('sqlite3').verbose();
// Dosya yollarını düzgün bir şekilde birleştirmek için Node.js'in yerleşik path modülünü kullanıyoruz.
const path = require('path');

// Express uygulamasını başlatıyoruz.
const app = express();
// Sunucumuzun çalışacağı portu belirliyoruz.
const PORT = 3000;

// Gelen JSON formatındaki verileri okuyabilmek için bu ayarı ekliyoruz (Middleware).
app.use(express.json());

// 'public' klasöründeki HTML, CSS ve JS dosyalarını kullanıcıya (tarayıcıya) statik olarak sunuyoruz.
app.use(express.static(path.join(__dirname, 'public')));

// SQLite veritabanı bağlantısını kuruyoruz.
// Eğer dosya yoksa, otomatik olarak bulunduğumuz klasörde 'database.db' adında bir dosya oluşturur.
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        // Bağlantı sırasında bir hata olursa konsola yazdırıyoruz.
        console.error('Veritabanına bağlanılamadı:', err.message);
    } else {
        console.log('SQLite veritabanına başarıyla bağlanıldı.');

        // Veritabanı bağlandıktan sonra, 'Prompts' adında bir tablomuz yoksa oluşturuyoruz.
        // Bu tablo; id (otomatik artan), kategori, prompt_metni ve tarih sütunlarını içeriyor.
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS Prompts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kategori TEXT NOT NULL,
                prompt_metni TEXT NOT NULL,
                tarih DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;
        db.run(createTableQuery, (err) => {
            if (err) {
                console.error('Tablo oluşturma hatası:', err.message);
            } else {
                console.log('Prompts tablosu hazır veya zaten mevcut.');
            }
        });

        // EarlyAccess tablosu oluşturuyoruz (erken erişim istekleri için)
        const createEarlyAccessTableQuery = `
            CREATE TABLE IF NOT EXISTS EarlyAccess (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                tarih DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;
        db.run(createEarlyAccessTableQuery, (err) => {
            if (err) {
                console.error('EarlyAccess tablosu oluşturma hatası:', err.message);
            } else {
                console.log('EarlyAccess tablosu hazır veya zaten mevcut.');
            }
        });
    }
});

// Yeni bir prompt kaydetmek için POST API rotası.
app.post('/api/prompts', (req, res) => {
    // İstemciden (Frontend'den) gelen verileri alıyoruz.
    const { kategori, prompt_metni } = req.body;

    // Gelen verilerin boş olup olmadığını kontrol ediyoruz.
    if (!kategori || !prompt_metni) {
        // Eğer veriler eksikse 400 (Bad Request) koduyla hata mesajı döndürüyoruz.
        return res.status(400).json({ error: 'Kategori ve prompt metni zorunludur.' });
    }

    // Veritabanına veri eklemek için SQL sorgumuz.
    const insertQuery = `INSERT INTO Prompts (kategori, prompt_metni) VALUES (?, ?)`;

    // Sorguyu çalıştırıyoruz.
    db.run(insertQuery, [kategori, prompt_metni], function (err) {
        if (err) {
            // Veritabanı hatası durumunda 500 (Server Error) dönüyoruz.
            console.error('Veri kaydetme hatası:', err.message);
            res.status(500).json({ error: 'Veritabanına kaydedilirken bir hata oluştu.' });
        } else {
            // Başarılı olursa kaydedilen verinin ID'sini ve başarı mesajını dönüyoruz.
            res.status(201).json({
                message: 'Prompt başarıyla kaydedildi!',
                id: this.lastID
            });
        }
    });
});

// Kaydedilen promptları listelemek için GET API rotası.
app.get('/api/prompts', (req, res) => {
    // Veritabanından tüm promptları en yenisi en üstte (tarihe göre azalan) olacak şekilde çekiyoruz.
    const selectQuery = `SELECT * FROM Prompts ORDER BY tarih DESC`;

    db.all(selectQuery, [], (err, rows) => {
        if (err) {
            // Bir hata olursa durumu bildiriyoruz.
            console.error('Veri çekme hatası:', err.message);
            res.status(500).json({ error: 'Veriler getirilirken bir hata oluştu.' });
        } else {
            // Başarılı olursa satırları (rows) JSON olarak Frontend'e gönderiyoruz.
            res.status(200).json(rows);
        }
    });
});

// Tüm promptları silmek için DELETE API rotası
app.delete('/api/prompts', (req, res) => {
    db.run(`DELETE FROM Prompts`, function (err) {
        if (err) {
            res.status(500).json({ error: 'Silme hatası' });
        } else {
            res.status(200).json({ message: 'Tüm promptlar silindi' });
        }
    });
});

// Erken erişim isteği kaydetmek için POST API rotası
app.post('/api/early-access', (req, res) => {
    const { email } = req.body;

    // Email'in boş olup olmadığını kontrol ediyoruz
    if (!email || !email.trim()) {
        return res.status(400).json({ error: 'E-posta adresi zorunludur.' });
    }

    // Email formatını basit kontrol ediyoruz
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ error: 'Geçerli bir e-posta adresi giriniz.' });
    }

    const insertQuery = `INSERT INTO EarlyAccess (email) VALUES (?)`;

    db.run(insertQuery, [email.trim()], function (err) {
        if (err) {
            // UNIQUE constraint hatası: email zaten var
            if (err.message.includes('UNIQUE')) {
                return res.status(409).json({ 
                    error: 'Bu e-posta adresi zaten erken erişim istedi! Lütfen başka bir adres deneyin.' 
                });
            }
            console.error('Erken erişim kaydetme hatası:', err.message);
            res.status(500).json({ error: 'Veritabanına kaydedilirken bir hata oluştu.' });
        } else {
            res.status(201).json({
                message: 'Erken erişim isteğiniz alındı! Size ulaşmak için sabırsızlanıyoruz.',
                id: this.lastID
            });
        }
    });
});

// Erken erişim isteklerini listelemek için GET API rotası
app.get('/api/early-access', (req, res) => {
    const selectQuery = `SELECT * FROM EarlyAccess ORDER BY tarih DESC`;

    db.all(selectQuery, [], (err, rows) => {
        if (err) {
            console.error('Veri çekme hatası:', err.message);
            res.status(500).json({ error: 'Veriler getirilirken bir hata oluştu.' });
        } else {
            res.status(200).json(rows);
        }
    });
});

// Tüm erken erişim isteklerini silmek için DELETE API rotası
app.delete('/api/early-access', (req, res) => {
    db.run(`DELETE FROM EarlyAccess`, function (err) {
        if (err) {
            res.status(500).json({ error: 'Silme hatası' });
        } else {
            res.status(200).json({ message: 'Tüm erken erişim istekleri silindi' });
        }
    });
});

// Sunucuyu başlatıp belirtilen portta dinlemeye başlıyoruz.
app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor...`);
});
