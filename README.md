# CipherPulse

**[İndirme, kurulum ve API anahtarı ayarları](docs/KURULUM.md)**

Parola analizi ve üretimi tarayıcıda çalışır. Node.js 24 ve npm ile proje kökünden çalıştırın.

| Komut | İşlev |
| --- | --- |
| npm ci | Kilit dosyasından iki çalışma alanını kurar |
| npm run dev | Vite ve Express API'yi tek adreste başlatır |
| npm test | Ön yüz ve sunucu testlerini çalıştırır |
| npm run lint | Kaynak kodunu denetler |
| npm run build | frontend/dist klasörünü üretir |
| npm start | Derlenmiş uygulamayı http://127.0.0.1:3001 üzerinde sunar |
| npm run preview | Derlemeyi Vite ile önizler |

[Proje yapısı](docs/architecture.md) · [Sunucu](backend/README.md) · [Veri kümesi](datasets/README.md)

## Kullanım

Bireysel Analiz ekranında güç, öneriler, alternatif üretimi ve metodoloji aynı sayfadadır. İsteğe bağlı kontrol için Pwned Passwords hizmetine yalnızca SHA-1 özetinin ilk beş karakteri gönderilir. Hizmet IP adresini görebilir. [Servis belgesi](https://haveibeenpwned.com/API/v3#PwnedPasswords)

Toplu Analiz ekranında örnekleri yükleyin veya UTF-8 CSV dosyası seçin. Virgül, noktalı virgül ve sekme desteklenir. Sütunlar 1'den başlar. Başlık seçimini denetleyin. Ham değerler rapora yazılmaz. Boşluklar korunur ve geçersiz olarak işaretlenir. En fazla 5.000 satır, 2 MB, 100 sütun ve örnek başına 128 karakter desteklenir. Yerel toplu analiz dışarıya sorgu göndermez.

[Doğrulama sonuçları](docs/pre-ai-tests.md) · [Yapay zekâ entegrasyonu](backend/src/services/ai/README.md)

## Gemini

[Gemini ayarları ve veri sınırları](backend/src/services/ai/README.md). Yerel puanlama ve parola üretimi çevrimdışı çalışabilir. İsteğe bağlı model değerlendirmesi internet ve API anahtarı gerektirir.

Hazırlayan: github.com/jihadaltuqa03-beep