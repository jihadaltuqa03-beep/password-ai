# Gemini öncesi doğrulama

## Veri ve kapsam

1.000 sentetik satırın 970'i geçerli, 30'u geçersizdir. İlk örnekten sonra gelen 50 tekrar korunur. Güç düzeylerine göre sıra ile 160, 210, 260, 210 ve 130 geçerli satır vardır. Yuvarlanmış ortalama 57/100, kuralları sağlayan satır sayısı 456/970'dür. Tekrarlar ortalamaya dahildir. Bir satırda birden çok risk olabilir. Bu değerler yalnızca örnek veri kümesini tanımlar. Model doğruluğu veya gerçek kullanıcı güvenliği ölçülmemiştir.

## Test sonuçları

- Node testleri için proje kökünde npm test çalıştırılır. CSV, karakterler, puan, üretim, rapor, sunucu, izinli alanlar ve dış hizmet hata durumları kapsanır.
- Edge üzerinde 1366×860 ve 375×812 tarayıcı boyutları denendi. Yatay sayfa taşması görülmedi. Fiziksel telefon testi yapılmadı.
- Vite ve Express sürümlerinde örnek yükleme, iptal, yeniden başlatma, tekrarları süzme, önceki veri kümesinde 99 satırlık CSV dışa aktarma, elle giriş ve noktalı virgüllü dosya denendi.
- Pwned Passwords için sentetik bir girdinin özet ön ekiyle canlı yanıt alındı. Bağlantı hatası ayrıca dış istek engellenerek doğrulandı. Eşleşme, dolgu satırı, hatalı yanıt ve hizmet hatası sahte yanıtlarla sınandı.
- Kullanıcı girdileri rapora eklenmez. Dosya ve örnekler tarayıcıda işlenir. Kayıtlar gönderilmeden önce işçi tarafından sonuç alanlarına dönüştürülür.
- 5.000 satır ve 2 MB uygulama sınırlarıdır. Bu sınırlar tüm cihazlarda ölçülmüş performans garantisi değildir.
- Simülasyon eğitim amaçlıdır. Sonuçlar gerçek saldırı veya ölçülmüş donanım süreleri değildir.
