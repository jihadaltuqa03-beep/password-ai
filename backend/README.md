# CipherPulse sunucusu

Proje kökünde Node.js 24 ile çalıştırın.

- Geliştirme için `npm run dev` komutu Vite ile Express API'yi aynı adreste başlatır.
- Yerel sunum için önce `npm run build`, ardından `npm start` çalıştırın. Tarayıcıda http://127.0.0.1:3001 adresini açın. PORT ile bağlantı noktası değiştirilebilir.
- `npm test` tüm testleri çalıştırır.

GET /api/health bağlantıyı, GET /api/capabilities etkin özellikleri bildirir.
Parola analizi ve üretimi tarayıcıda yapılır. Sunucu parola kabul etmez.
İsteğe bağlı Gemini bağlantısı için [kurulum](src/services/ai/README.md). Yerel özellikler anahtar olmadan da çalışır.
