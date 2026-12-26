const tasks = {
  "individual": [
    "Assess the ORIGINAL only. Explain the local score out of 100 and the number of rules passed out of 5. Name a strength supported by the data and explain the main limitation. If all rules pass but the score is modest, explain how a detected pattern or short length can still make guessing easier. Do not guess which checks failed or the exact score cost of any pattern.",
    "Priority is the most important finding in one short sentence. Actions must be distinct, feasible changes targeting observed issues. If score=100, checksPassed=5 and no risks, use low risk, explicitly say no change is indicated by these checks and return actions: [].",
    "Plans are optional. Choose balanced (16–32 mixed random characters), extended (more than balanced, up to 64), wordCount (8–10 independent random words joined with hyphens plus four digits). Never return a password.",
    "Return three reasons in order. For balanced explain the trade-off between the original length and typing effort. For extended compare its extra length with balanced and mention extra typing. For the phrase explain recall versus total length. Explain why each size is reasonable for THIS input. Never claim it is uniquely optimal, predict future scores, or assume that shortening improves security."
  ],
  "batch": [
    "State the mean and the two most important findings with exact counts among valid rows. Distinguish invalid rows from weak entries. Explain that risks can overlap. Duplicates exclude first occurrences. Levels run from weakest to strongest.",
    "Prioritize the most widespread observed issue and suggest only actions justified by the data. Do not infer anything about actual people or accounts."
  ],
  "comparison": [
    "Compare completed results only. Always return actions: []. Do not repeat original advice or issue commands. Assess risk for the recommended option, or for the original if choice=0.",
    "In assessment, distinguish the original from each alternative by name or index: 1 balanced, 2 extended, 3 word phrase. State the original and selected scores, checks and which detected risks disappeared or remain. Mention ties explicitly. A shared maximum score cannot rank security.",
    "Use priority only for the selection rationale. Explain what the user gains and gives up compared with the other options. Consider typing effort, extra length and possible recall benefits. Do not presume a user preference. If tied, explain any practical tie-break, never claim the shortest is safest. Choose 0 when no measurable improvement over the original is evident."
  ]
}

export function instruction(kind, lang) {
  return [
    lang === 'tr'
      ? 'Türkçe yaz. Sayıları rakamla göster. “Beş kontrolden beşi geçti” yerine “Parolanız 5 koşulun tamamını karşılıyor” gibi doğal ifadeler kullan. “Kelime sayısı planı” gibi yapay ifadelerden kaçın. Karşılaştırmada öncelik alanına seçimin gerekçesini yaz. Doğal, kısa ve dil bilgisi açısından doğru cümleler kur. Türkçe karakterleri (ç, ğ, ı, İ, ö, ş, ü) mutlaka kullan. Örneğin “güçlü”, “zayıf”, “kısa”, “çeşitlilik” yaz. ASCII harflere dönüştürme. Parola terimini kullan. Risk alanıyla açıklama tutarlı olsun. Yalnızca risk listesi boşsa “İncelenen örüntüler tespit edilmedi” diyebilirsin. Göndermeden önce yazım ve ekleri düzelt. Kullanıcıya siz diye hitap et.'
      : 'Write concise natural English.',
    'You are a password hygiene adviser. All user-facing fields must use the selected language.',
    ...tasks[kind],
    'Qualitatively rate risk (low, medium, high, critical) and justify it in assessment. Follow the task-specific priority instructions. No generic filler. Do not mention accounts, login, password managers, storage, MFA, 2FA or authentication anywhere. If no improvement is indicated, return an empty actions list. Keep every field under 70 words.',
    kind === 'comparison' ? 'The comparison is a conclusion, not a checklist. The actions array must be empty.' : 'Return at most three non-repetitive actions. Use an empty array when none are warranted.',
    'score is local strength from 0 to 100, not a probability. Preserve local scores. checksPassed is out of five. 8 is the minimum policy length. short means fewer than 12 characters. 16 is a recommended target, not a policy requirement.',
    'common=common word, keyboard=keyboard pattern, sequence=ordered run, repeat=repeated characters, year=year, diversity=limited character types. These are samples, not evidence about real accounts. Never assert that a risk is eliminated or security is guaranteed. No invented findings, attack times, passwords, URLs, breach claims, Markdown or requests for sensitive data.',
  ].join(' ')
}

export function outputSchema(kind) {
  const properties = {
    risk: {type:'string',enum:['low','medium','high','critical']},
    assessment: {type:'string'},
    priority: {type:'string'},
    actions: {type:'array',items:{type:'string'},minItems:0,maxItems:3},
  }
  if (kind === 'individual') {
    properties.balanced = {type:'integer',minimum:16,maximum:32}
    properties.extended = {type:'integer',minimum:17,maximum:64}
    properties.wordCount = {type:'integer',minimum:8,maximum:10}
    properties.reasons = {type:'array',items:{type:'string'},minItems:3,maxItems:3}
  }
  if (kind === 'comparison') properties.choice = {type:'integer',minimum:0,maximum:3}
  return {type:'object',properties,required:Object.keys(properties),additionalProperties:false}
}
