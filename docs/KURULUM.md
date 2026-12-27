# CipherPulse | Kurulum ve kullanım

CipherPulse parolaları tarayıcıda değerlendirir. İsteğe bağlı yapay zekâ özelliği, parola metni yerine ölçüm özetlerini yorumlar. Sunucu anahtarı bu depoya dahil değildir.

## 1. Projeyi bilgisayarınıza kaydedin

Özel depoya erişimi olan GitHub hesabınızla oturum açın. Node.js 24 ve Git kuruluysa PowerShell'de çalıştırın.

```powershell
git clone https://github.com/jihadaltuqa03-beep/password-ai.git CipherPulse
cd CipherPulse
npm.cmd ci
```

Git kullanmadan kaydetmek için GitHub'da **Code → Download ZIP** seçeneğini kullanın. Arşivi çıkarın. İçinde `frontend`, `backend` ve `package.json` bulunan klasörde PowerShell açın ve yalnızca `npm.cmd ci` çalıştırın. ZIP kopyası otomatik güncellenmez.

## 2. Yapay zekâyı etkinleştirin

Yalnızca ilk kurulumda proje kökünden çalıştırın.

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
notepad backend/.env
```

`GEMINI_API_KEY=` satırında eşittir işaretinden sonra geçerli anahtarınızı yapıştırıp kaydedin. Dosya adı `backend/.env` olmalı. Anahtarı GitHub'a, ön yüz koduna veya ekran görüntülerine eklemeyin. Model erişiminiz varsa `GEMINI_MODEL=gemini-3.5-flash-lite` ayarını koruyun.

## 3. Başlatın ve kontrol edin

```powershell
npm.cmd run dev
```

Terminaldeki **Local** adresini açın. Terminali açık tutun. Durdurmak için Ctrl+C kullanın. Sonraki açılışlarda aynı klasörde yalnızca başlatma komutu yeterlidir.

- `/api/health` yolunda `status: ok` sunucu bağlantısını gösterir.
- `/api/capabilities` yolunda `ai: true` ayarların bulunduğunu gösterir. Canlı bağlantıyı doğrulamak için **Orta → Yapay Zekâ ile Değerlendir** adımlarını sentetik örnekle deneyin.
- Anahtar olmadan yerel analiz ve üretim çalışır. 429 hatasında kota ve istek sıklığını, erişim hatasında anahtarı ve model iznini kontrol edin.

## 4. Yapay zekâ nasıl yönlendirilir?

`backend/src/services/ai/prompts.js` görevleri, dili ve yanıt biçimini belirler. `context.js` gönderilen alanları, `geminiService.js` yanıtları denetler. Aynı kod ve model ayarı aynı kuralları kullanır. Model yanıtları değişebilir. Yerel puanı model belirlemez. Aynı sağlayıcı projesini kullanan cihazlar o projenin kotasını paylaşır.

## 5. Güncelleme ve doğrulama

Git ile aldıysanız yerel değişikliklerinizi kaydettikten sonra `git pull --ff-only` çalıştırın. Bağımlılıklar değişmişse `npm.cmd ci` komutunu tekrarlayın. Yerel anahtarınızı paylaşmayın.

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd start
```

Son iki komut geliştirme moduna alternatif olarak derlenmiş uygulamayı http://127.0.0.1:3001 adresinde sunar.

