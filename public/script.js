// Sayfa yüklendiğinde çalışacak ana fonksiyon
document.addEventListener('DOMContentLoaded', () => {
    // Menü butonları için click olayları (Görünüm geçişleri)
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            switchSection(target);
        });
    });

    // Sayfa ilk yüklendiğinde veritabanından promptları çekiyoruz
    fetchPrompts();

    // --- Ürün Özellikleri (Vercel Style) Görsel Geçişleri ---
    const phTabs = document.querySelectorAll('.ph-tab');
    const phImage = document.getElementById('ph-image');

    if (phTabs.length > 0 && phImage) {
        phTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Aktif tab'ı değiştir
                phTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Görseli yumuşak geçişle değiştir
                const imgName = tab.getAttribute('data-img');
                phImage.style.opacity = '0';

                setTimeout(() => {
                    if (imgName === 'dashboard') phImage.src = 'images/nexus_dashboard.png';
                    if (imgName === 'visual') phImage.src = 'images/nexus_visual_art.png';
                    if (imgName === 'code') phImage.src = 'images/nexus_code_art.png';
                    phImage.style.opacity = '1';
                }, 300); // 300ms transition süresi
            });
        });
    }

    // ============================================================
    // BÖLÜM: DOKÜMANTASYON SAYFALARI (TÜM SEKMELER) İÇİN JS İŞLEMLERİ
    // Junior Dostu Not: Bu kodlar, her bir sekmedeki sol menü
    // tıklamalarını ayrı ayrı yönetir ve sağ menüyü (TOC) dinamik günceller.
    // ============================================================
    const docsLinks = document.querySelectorAll('.docs-link');

    // Sol menüdeki butonlara tıklandığında...
    if (docsLinks.length > 0) {
        docsLinks.forEach(link => {
            link.addEventListener('click', () => {
                // SADECE aktif olan section'ın içindeki linklerin active sınıfını kaldır
                const parentSection = link.closest('.page-section');
                if (!parentSection) return;

                const sectionLinks = parentSection.querySelectorAll('.docs-link');
                sectionLinks.forEach(l => l.classList.remove('active'));

                // Sadece tıklanan linke active ver
                link.classList.add('active');

                // 2. Tıklanan butonun 'data-doc' değerini al
                const targetDocId = link.getAttribute('data-doc');
                const sectionArticles = parentSection.querySelectorAll('.doc-article');

                // 3. Makaleleri dön; id'si eşleşeni göster
                sectionArticles.forEach(article => {
                    article.classList.remove('active');
                    if (article.id === 'doc-' + targetDocId) {
                        article.classList.add('active');
                    }
                });

                // 4. İçerik değişince sağ taraftaki "Bu Sayfada" (TOC) menüsünü yeniden oluştur
                generateTableOfContents();
            });
        });
    }

    // Sağ taraftaki "Bu Sayfada" menüsünü dinamik olarak oluşturan fonksiyon
    function generateTableOfContents() {
        // SADECE ekranda aktif (görünür) olan sekmeyi buluyoruz
        const activeSection = document.querySelector('.page-section.active');
        if (!activeSection) return;

        const tocMenu = activeSection.querySelector('.toc-menu');
        if (!tocMenu) return; // o sayfada TOC menüsü yoksa devam et

        const activeArticle = activeSection.querySelector('.doc-article.active');
        if (!activeArticle) return;

        // Aktif makalenin içindeki tüm alt başlıkları bul
        const h2Tags = activeArticle.querySelectorAll('h2');
        tocMenu.innerHTML = ''; // Eski menüyü temizle

        // Her bir h2 etiketi için yeni li>a oluştur
        h2Tags.forEach(h2 => {
            const li = document.createElement('li');
            const a = document.createElement('a');

            a.href = '#' + h2.id;
            a.textContent = h2.textContent;

            li.appendChild(a);
            tocMenu.appendChild(li);
        });
    }

    // Sayfa ilk yüklendiğinde TOC menüsünü bir kez oluştur
    generateTableOfContents();

    // switchSection global fonksiyonunu override etmek yerine
    // bu fonksiyon dışarıdan çağrıldığı için TOC'i güncelleyecek global bir event dinleyici de ekleyebiliriz
    // Ama biz doğrudan switchSection içinde de çağıracağız.
    window.generateTableOfContents = generateTableOfContents;


    // ============================================================
    // DOKÜMANLARDAKİ "KOPYALA" BUTONU FONKSİYONU
    // ============================================================
    const copyBtns = document.querySelectorAll('.doc-code-block .copy-btn');
    copyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Tıklanan butonun bulunduğu kutunun hemen sonrasındaki <pre> etiketini bul
            const codeBlock = e.target.parentElement.nextElementSibling;
            const textToCopy = codeBlock.textContent;

            // JS Clipboard API kullanarak metni bilgisayarın panosuna kopyala
            navigator.clipboard.writeText(textToCopy).then(() => {
                // Kullanıcıya kopyalandığını hissettirmek için butonu görsel olarak değiştir
                const originalText = btn.textContent;
                btn.textContent = 'Kopyalandı!';
                btn.style.color = '#a7f3d0'; // Yeşile boya

                // 2 saniye sonra orijinal haline geri çevir
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.color = '';
                }, 2000);
            });
        });
    });

});

// Sayfalar (sekmeler) arası geçiş yapan fonksiyon
function switchSection(sectionId) {
    // Bütün sekmeleri gizle
    const sections = document.querySelectorAll('.page-section');
    sections.forEach(sec => sec.classList.remove('active'));

    // Bütün menü butonlarındaki active sınıfını kaldır
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => btn.classList.remove('active'));

    // İlgili sekmeyi görünür yap
    const targetSection = document.getElementById(sectionId);
    if (targetSection) targetSection.classList.add('active');

    // İlgili butonu aktif yap
    const activeBtn = document.querySelector(`.nav-btn[data-target="${sectionId}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Sayfa değiştiğinde aktif olan sekmenin TOC menüsünü hemen oluştur
    if (typeof window.generateTableOfContents === 'function') {
        window.generateTableOfContents();
    }
}

// Stüdyo sekmeleri (Görsel / Kod) arası geçiş yapan fonksiyon
function switchStudioTab(tabId) {
    // Tüm butonları pasif yap
    const buttons = document.querySelectorAll('.studio-tab-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });

    // Tıklanan butonu aktif yap
    const activeBtn = document.querySelector(`.studio-tab-btn[onclick="switchStudioTab('${tabId}')"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    // Tüm panelleri gizle
    const panels = document.querySelectorAll('.studio-panel');
    panels.forEach(panel => panel.style.display = 'none');

    // Hedef paneli göster
    const targetPanel = document.getElementById(`studio-${tabId}`);
    if (targetPanel) {
        targetPanel.style.display = 'block';
    }
}

// Görsel Prompt Üretme Mantığı
function updateVisualPrompt() {
    const topic = document.getElementById('v-topic').value.trim() || '[Konu]';
    const style = document.getElementById('v-style').value;
    const light = document.getElementById('v-light').value;
    const comp = document.getElementById('v-comp').value;

    let promptArr = [];
    promptArr.push(topic);
    if (style) promptArr.push(`${style} style`);
    if (light) promptArr.push(light);
    if (comp) promptArr.push(comp);

    // Kalite artırıcı eklentiler (sabit)
    promptArr.push('masterpiece', '8K resolution', 'highly detailed');

    const finalPrompt = promptArr.join(', ');
    document.getElementById('visual-result').innerText = finalPrompt;
}

// Kod Prompt Üretme Mantığı
function updateCodePrompt() {
    const lang = document.getElementById('c-lang').value || '[Dil]';
    const task = document.getElementById('c-task').value;
    const level = document.getElementById('c-level').value;
    const extra = document.getElementById('c-extra').value.trim();

    let taskText = '';
    switch (task) {
        case 'refactor': taskText = 'Lütfen bu kodu yeniden düzenle (refactor et)'; break;
        case 'debug': taskText = 'Lütfen bu koddaki hatayı bul ve açıkla'; break;
        case 'optimize': taskText = 'Lütfen bu kodu performans için optimize et'; break;
        case 'document': taskText = 'Lütfen bu koda eğitici yorum satırları ekle'; break;
        case 'test': taskText = 'Lütfen bu kod için unit testler yaz'; break;
        case 'review': taskText = 'Lütfen bu kodu incele ve güvenlik/kalite önerileri sun'; break;
        default: taskText = '[İşlem Seçilmedi]'; break;
    }

    let prompt = `Sen ${level} deneyim seviyesinde bir uzmansın.\n\nDil: ${lang}\nGörev: ${taskText}.\n`;
    if (extra) {
        prompt += `Ek Bağlam: ${extra}\n`;
    }

    prompt += `\nLütfen adım adım açıklayarak ve temiz kod prensiplerine uyarak cevap ver.`;

    document.getElementById('code-result').innerText = prompt;
}

// Promptu panoya kopyalama fonksiyonu
function copyPrompt(elementId) {
    const text = document.getElementById(elementId).innerText;
    if (text.includes('doldurun') || text.includes('seçmeyin') || text.includes('Seçiniz') || text.includes('[Konu]')) {
        alert('Lütfen önce bir prompt oluşturun!');
        return;
    }

    navigator.clipboard.writeText(text).then(() => {
        alert('Prompt kopyalandı! 📋');
    }).catch(err => {
        console.error('Kopyalama hatası:', err);
    });
}

// Veritabanına kaydetme (POST isteği)
async function savePrompt(type) {
    let resultId = type === 'visual' ? 'visual-result' : 'code-result';
    let text = document.getElementById(resultId).innerText;
    let category = type === 'visual' ? 'Görsel' : 'Kod';

    if (text.includes('doldurun') || text.includes('Seçiniz') || text.includes('[Konu]')) {
        alert('Lütfen önce kaydedilecek bir prompt oluşturun.');
        return;
    }

    try {
        const response = await fetch('/api/prompts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kategori: category, prompt_metni: text })
        });

        if (response.ok) {
            alert('Başarıyla veritabanına kaydedildi! 💾');
            fetchPrompts(); // Listeyi güncelle
        } else {
            alert('Kaydetme hatası!');
        }
    } catch (err) {
        console.error(err);
        alert('Sunucuya bağlanırken hata oluştu.');
    }
}

// Veritabanından promptları çekme (GET isteği)
async function fetchPrompts() {
    try {
        const response = await fetch('/api/prompts');
        const data = await response.json();

        const listDiv = document.getElementById('saved-list');
        const countBadge = document.getElementById('saved-count');

        listDiv.innerHTML = '';
        countBadge.innerText = data.length || '0';

        if (data.length === 0) {
            listDiv.innerHTML = '<div class="empty-state">Henüz kayıtlı prompt yok. Yukarıdan bir prompt oluşturup kaydedin!</div>';
            return;
        }

        data.forEach(item => {
            const dateStr = new Date(item.tarih).toLocaleString('tr-TR');
            const div = document.createElement('div');
            div.className = 'saved-item';
            div.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:0.8rem; font-weight:bold; color:var(--primary-color)">[${item.kategori}]</span>
                    <span style="font-size:0.8rem; color:var(--text-muted)">${dateStr}</span>
                </div>
                <p>${item.prompt_metni}</p>
            `;
            listDiv.appendChild(div);
        });

    } catch (err) {
        console.error(err);
    }
}

// Tüm kayıtları silme fonksiyonu - Sunucuya DELETE isteği atar
async function clearAllSaved() {
    if (!confirm('Tüm kayıtları silmek istediğinize emin misiniz?')) return;

    try {
        const response = await fetch('/api/prompts', { method: 'DELETE' });
        if (response.ok) {
            alert('Tüm kayıtlar başarıyla silindi! 🗑️');
            fetchPrompts(); // Listeyi boşaltmak için yeniden çekiyoruz
        } else {
            alert('Silme işlemi başarısız oldu.');
        }
    } catch (err) {
        console.error(err);
        alert('Sunucu hatası.');
    }
}

// Erken erişim isteği fonksiyonu
async function requestEarlyAccess() {
    const emailInput = document.getElementById('early-access-email');
    const messageDiv = document.getElementById('early-access-message');
    const email = emailInput.value.trim();

    // Email boş mu kontrol et
    if (!email) {
        messageDiv.textContent = 'Lütfen bir e-posta adresi giriniz.';
        messageDiv.style.color = '#ff6b6b';
        return;
    }

    // Email format kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        messageDiv.textContent = 'Geçerli bir e-posta adresi giriniz.';
        messageDiv.style.color = '#ff6b6b';
        return;
    }

    try {
        const response = await fetch('/api/early-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email })
        });

        const data = await response.json();

        if (response.ok) {
            // Başarılı - mesajı yeşil yap ve input'ı temizle
            messageDiv.textContent = '✅ ' + data.message;
            messageDiv.style.color = '#a7f3d0';
            emailInput.value = '';
            
            // 5 saniye sonra orijinal mesaja geri dön
            setTimeout(() => {
                messageDiv.textContent = 'Spam yapmayız, sadece hazır olduğunda haber veririz.';
                messageDiv.style.color = 'var(--text-muted)';
            }, 5000);
        } else {
            // Hata - kırmızı mesaj göster
            messageDiv.textContent = ' ' + data.error;
            messageDiv.style.color = '#ff6b6b';
        }
    } catch (err) {
        console.error(err);
        messageDiv.textContent = 'Sunucuya bağlanırken hata oluştu.';
        messageDiv.style.color = '#ff6b6b';
    }
}
