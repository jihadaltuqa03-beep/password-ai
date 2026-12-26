# Gemini danışmanı

Proje kökünde npm ci ve npm run dev ile çalıştırın. backend/.env.example dosyasını yalnızca backend/.env yoksa kopyalayın. GEMINI_API_KEY değerini sunucuda tutun. Anahtarı Git'e eklemeyin. GEMINI_MODEL varsayılanı gemini-3.5-flash-lite. Modeli değiştirmeden önce hesap erişimi ve ücretleri kontrol edin. Otomatik model geçişi yoktur.

- prompts.js dil, talimatlar ve JSON şemasını içerir.
- context.js bireysel ve toplu alanları doğrular. Parola, özet ve CSV satırları kabul edilmez.
- geminiService.js Google SDK çağrısını ve yanıt denetimini yapar.
- POST /api/ai/individual yerel puan, uzunluk, geçen kontrol sayısı ve risk kodlarını işler.
- POST /api/ai/comparison, ilk parolanın ve üç alternatifin yalnızca doğrulanmış özelliklerini alır. 0 belirgin bir iyileşme olmadığını, 1–3 ise önerilen seçeneği belirtir.
- POST /api/ai/batch yalnızca toplu istatistikleri alır.
- “Yapay Zekâ ile Değerlendir” ve “Yapay Zekâ ile Karşılaştır” düğmeleri istek gönderir. Yerel puan değişmez. Dengeli seçenek 16–32 karakter, ikinci seçenek ilkinden uzun ve en fazla 64 karakterdir. Üçüncü seçenek, yerel listeden bağımsız seçilen 8–10 kelime ve dört rakamdan oluşur. Üretim Web Crypto ile tarayıcıda yapılır. Tam puan, beş koşul ve boş risk listesi durumunda değişiklik isteğe bağlıdır.
- /api/capabilities içindeki ai alanı yalnızca yapılandırma durumudur. Başarılı bir çağrı veya ücretsiz kullanım kanıtı değildir.
- İstek sınırı uygulama işlemi başına dakikada sekiz, aynı anda iki istektir. Sunucu yerel kullanım içindir. Genel erişime açmadan önce kimlik doğrulama ve kullanıcı bazlı kota gerekir.
- npm test ağ bağlantısı ve gerçek anahtar gerektirmez. Canlı doğrulama yalnızca sentetik verilerle ve uygun kota kontrol edildikten sonra yapılmalıdır.
