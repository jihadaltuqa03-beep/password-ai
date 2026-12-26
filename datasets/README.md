# Sentetik değerlendirme verileri

demo.csv, 920 farklı geçerli örnek, her düzeyden 10 ek tekrar ve 30 geçersiz giriş içerir. Tekrarlar dahil güç dağılımı 160, 210, 260, 210 ve 130 kayıttır. Her örnek en fazla iki kez görülür. Türkçe ve İngilizce kelimeler, kısa diziler, simgeler ve karışık karakterler kullanılır. Geçersiz örnekler boş alan, boşluk, emoji, desteklenmeyen harfler ve uzunluk sınırı durumlarını kapsar.

Proje kökünde npm ci sonrasında node datasets/generate.mjs ile yeniden üretilir. Sabit başlangıç değeri 7301 ve kilitli bağımlılık sürümleri kullanılır. İlk sütun sıra, ikinci sütun örnektir. Değerlendirme motoru örnekleri düzeylere ayırdığı için bu veri kümesi bağımsız doğruluk ölçümü veya model eğitimi için uygun değildir. Örnekler parola olarak kullanılmamalıdır.
