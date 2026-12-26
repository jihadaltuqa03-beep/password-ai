import { GoogleGenAI } from '@google/genai'
import { instruction, outputSchema } from './prompts.js'

// Keep categorical safety claims out of the UI, even when the model returns valid JSON.
function qualify(text) {
  return text
    .replace(/risk(ler)?i(ni)? (tamamen )?ortadan kaldırır/giu, 'riski azaltmaya yardımcı olabilir')
    .replace(/eliminates? (all )?(the )?risks?\b/gi, 'may reduce risk')
    .replace(/Bu bulgular hesap güvenliğinizi ciddi biçimde tehdit etmektedir\./gi, 'Bu değerlendirme yalnızca incelenen örnekler için geçerlidir.')
}

export function parseAdvice(kind, raw) {
  const result = JSON.parse(raw)
  const keys = outputSchema(kind).required
  const valid = value => typeof value === 'string' && value.trim().length > 0 &&
    value.length <= 1200 && !/https?:\/\/|<[^>]+>/i.test(value)
  if (!result || Object.keys(result).length !== keys.length || !keys.every(k=>Object.hasOwn(result,k)) ||
      !valid(result.assessment) || !Array.isArray(result.actions) ||
      result.actions.length > 3 || !result.actions.every(valid) ||
      !valid(result.priority) || !['low','medium','high','critical'].includes(result.risk) ||
      (kind === 'comparison' && (!Number.isInteger(result.choice) || result.choice < 0 || result.choice > 3)) ||
      (kind === 'individual' && (!Array.isArray(result.reasons) || result.reasons.length !== 3 ||
        !result.reasons.every(valid) || ![result.balanced,result.extended,result.wordCount].every(Number.isInteger) ||
        result.balanced < 16 || result.balanced > 32 || result.extended <= result.balanced ||
        result.extended > 64 || result.wordCount < 8 || result.wordCount > 10))) throw new TypeError('Invalid advice')
  result.assessment = qualify(result.assessment)
  result.priority = qualify(result.priority)
  result.actions = result.actions.map(qualify)
  if (result.reasons) result.reasons = result.reasons.map(qualify)
  return result
}

export async function generateAdvice({ key, model }, kind, lang, context, signal) {
  const client = new GoogleGenAI({ apiKey:key, vertexai:false, httpOptions:{ timeout:25000, retryOptions:{ attempts:1 } } })
  const response = await client.models.generateContent({
    model, contents: JSON.stringify(context),
    config: {
      systemInstruction: instruction(kind,lang), responseMimeType:'application/json',
      responseJsonSchema:outputSchema(kind), abortSignal:signal, maxOutputTokens:4096,
    },
  })
  const version = response.modelVersion
  if (version && !version.startsWith(model)) throw new Error('Unexpected model')
  const advice = parseAdvice(kind,response.text)
  if (lang === 'tr' && !/[çğıöşüİÇĞÖŞÜ]/u.test(JSON.stringify(advice))) throw Error('Invalid Turkish text')
  return { advice: focusAdvice(kind, context, advice, lang), model, version:version || null }
}

export function focusAdvice(kind, context, advice, lang) {
  const unrelated = /2fa|mfa|authenticat|two[- ](factor|step)|password manager|parola yönetic|şifre yönetic|kimlik doğrula|aşamalı doğrula|faktörlü doğrula|oturum aç|hesaplarınız/i
  advice.actions = kind === 'comparison' ? [] : advice.actions.filter(a => !unrelated.test(a))
  const clean = c => c.score === 100 && c.checksPassed === 5 && !c.risks.length
  const tr = lang === 'tr'
  if (kind === 'individual' && clean(context)) {
    advice.risk = 'low'
    advice.actions = []
    advice.priority = tr ? 'Bu ölçümlere göre değişiklik gerekmiyor. Alternatifler isteğe bağlıdır.' : 'These checks indicate no need for a change. Alternatives are optional.'
  }
  if (kind === 'comparison' && clean(context.original) && advice.choice) {
    advice.choice = 0
    advice.assessment = tr ? 'Mevcut parola zaten 100 puan aldı ve beş koşulu karşıladı. Ölçülen özelliklerde daha iyi bir sonuç yok.' : 'The original already scored 100 and passed all five checks. No measured improvement.'
    advice.priority = tr ? 'Değişiklik gerekmiyor.' : 'No change indicated.'
    advice.actions = []
    advice.risk = 'low'
  }
  if ([advice.assessment,advice.priority,...(advice.reasons || [])].some(text=>unrelated.test(text))) throw Error('Off-topic response')
  return advice
}
