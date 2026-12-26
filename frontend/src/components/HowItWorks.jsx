import React from 'react'
import { ChartNoAxesColumn, Sparkles, KeyRound, ShieldCheck } from 'lucide-react'

const topics = [
  [ChartNoAxesColumn, 'Yerel parola analizi', 'Local password analysis',
    'Tarayıcıda çalışan zxcvbn, yaygın kelimeleri, tekrarları ve dizileri inceleyerek parolanın ne kadar kolay tahmin edilebileceğini değerlendirir. Uygulama, 0–4 arasındaki düzeyi ve uzunluğu kullanarak 100 üzerinden puan verir. Beş parola kuralını ayrıca denetler.',
    'In your browser, zxcvbn estimates predictability by checking common words, repetition and sequences. The app combines its 0–4 rating with length to calculate a score out of 100. It checks the five password rules separately.'],
  [Sparkles, 'Yapay zekâ ile değerlendirme', 'AI assessment',
    'İsteğiniz üzerine sunucu, izin verilen verileri doğrular ve SDK aracılığıyla yapay zekâ hizmetine iletir. Model riskleri açıklar, iyileştirme önerileri sunar ve alternatifleri karşılaştırır. Yerel puanı değiştirmez. Toplu analizde yalnızca özet istatistikler paylaşılır.',
    'On request, the server validates the allowed data and uses the SDK to call the AI service. The model explains risks, suggests improvements and compares alternatives without changing the local score. Batch analysis shares only aggregate statistics.'],
  [KeyRound, 'Cihazda parola üretimi', 'On-device generation',
    'Yapay zekâ iki parola için karakter sayısı, bir parola cümlesi için de kelime sayısı önerir. Tarayıcı, Web Crypto ile rastgele karakterleri ve kelimeleri seçer. Her alternatifi cihazınızda aynı kurallarla yeniden değerlendirir.',
    'AI suggests two password lengths and a word count for a passphrase. Your browser uses Web Crypto to select random characters and words, then evaluates each alternative on your device using the same rules.'],
  [ShieldCheck, 'Veri gizliliği', 'Data privacy',
    'Parolanız ve üretilen alternatifler cihazınızda kalır. Bireysel değerlendirme ve karşılaştırmada yalnızca puan, uzunluk, karşılanan kural sayısı ve risk türleri paylaşılır. Ayrı ve isteğe bağlı sızıntı kontrolünde Pwned Passwords hizmetine parola özetinin ilk 5 karakteri gönderilir.',
    'Your password and generated alternatives stay on your device. Individual reviews and comparisons share only scores, lengths, counts of rules met and risk types. A separate optional breach check sends the first five hash characters to Pwned Passwords.'],
]

export default function HowItWorks({lang,ui}) {
  const tr = lang === 'tr'
  return <section aria-labelledby="method-title" className="print:hidden space-y-3 pt-2">
    <h2 id="method-title" className={'font-bold text-sm '+ui.title}>{tr?'Metodoloji':'Methodology'}</h2>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {topics.map(([Icon,title,en,body,enBody])=><article key={en} className={'rounded-2xl border p-4 space-y-2 '+ui.card}>
        <h3 className={'flex items-center gap-2 font-bold text-sm '+ui.title}><Icon size={16} className="text-teal-500"/>{tr?title:en}</h3>
        <p className={'text-xs leading-relaxed '+ui.body}>{tr?body:enBody}</p>
      </article>)}
    </div>
  </section>
}
