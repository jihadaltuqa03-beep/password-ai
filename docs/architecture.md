# Proje yapısı

| Dizin | İçerik |
| --- | --- |
| frontend/src/App.jsx | Ana ekran, sekmeler ve analiz görünümü |
| frontend/src/components | Üretici, kural tabanlı öneriler ve bağlantı durumu |
| frontend/src/analysis | Yerel örüntü analizi ve parola politikası |
| frontend/src/utils | Tarayıcıda parola üretimi |
| frontend/src/services | Tarayıcının API istekleri |
| frontend/src/assets, frontend/public | Görseller ve statik dosyalar |
| backend/src/routes | Express API yolları |
| backend/src/controllers | İstek yanıtları |
| backend/src/config | Sunucu ayarları |
| backend/src/services/ai | Gemini danışmanı ve veri doğrulama |
| frontend/tests, backend/tests | İlgili çalışma alanının testleri |
| datasets | Sentetik örnekler için ayrılmış alan |

Vite geliştirme ve önizleme sırasında Express yollarını /api altında bağlar.
Derlemeden sonra Express yalnızca frontend/dist dizinini ve API yollarını sunar.
Sunucu portu için backend/.env.example dosyasını backend/.env olarak kopyalayabilirsiniz.
Bu ayar npm start için geçerlidir. Gemini kullanıcı isteğiyle sunucu üzerinden çağrılır. İsteğe bağlı bireysel sızıntı kontrolü tarayıcıdan yapılır. Toplu analiz Web Worker içinde yerel olarak çalışır.
