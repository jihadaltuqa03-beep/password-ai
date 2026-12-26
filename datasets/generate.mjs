import { writeFileSync } from 'node:fs'
import { analyzeBatch, summarize } from '../frontend/src/analysis/batch.js'

// Deterministic UI fixtures, never use as real credentials or ML labels.
let seed = 7301
function index(n) {
  seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
  return Math.floor(seed * n / 4294967296)
}
const pick = list => list[index(list.length)]
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = index(i+1)
    ;[items[i],items[j]] = [items[j],items[i]]
  }
  return items
}
const tr = 'Çınar İzmir Gölge Rüzgar Güneş Yıldız Yağmur Köpük Düş Kıyı Çiçek Üzüm Nehir Deniz Pınar Şubat Öğle Işık Martı Çayır Şehir Köprü Gümüş Şeker Kış Yaz Kuş Öykü Çatı Düğme Bulut Turna Kırmızı İnci Orman Erik Zeytin Balık Dağ Gök Mor Sarı Nar Kutu Ada Elma Yol Buz Ay Bahçe Çizgi Yeşil Fındık Yelken Kum Mavi Şafak Kağıt'.split(' ')
const en = 'Cedar Brook Maple Sunbeam Grove Anchor Fern Moss Hill Lake Moon Dawn Light Pine Cloud Spring Wave Valley Ocean Snow Rain Bird Wind Earth Silver Pearl Ruby Indigo Amber Birch Oak Coral Willow Sky Blue Ice Stone Apple Plum Lime Rose Glass Trail Island Swan Kite Oakleaf Candle Page Ridge Olive Bridge Orbit Bell Reed Seed Leaf Bay'.split(' ')
const alphabet = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ'
const digits = '0123456789'
const symbols = '!%&*#?'
const chars = (n,set) => Array.from({length:n},()=>pick(set)).join('')
const targets = [150,200,250,200,120]
const buckets = targets.map(()=>[])
const used = new Set()
function add(value) {
  if (used.has(value)) return
  const [r] = analyzeBatch([value])
  if (r.issue) throw Error('Invalid fixture')
  if (buckets[r.level].length < targets[r.level]) {
    buckets[r.level].push(value)
    used.add(value)
  }
}
for (const v of ['ŞİFRE','Password','ÇĞİÖŞÜçğıöşü','Işık2024','Snow2025','Çınar1234','Qwerty','Gölgeeee','Blueabcd','Öykü7!İz']) add(v)
for (let i=0; i<90; i++) {
  const words = i%2 ? tr : en
  add(pick(words)+'-'+pick(words)+pick(symbols)+chars(3,digits))
}
for (let i=0; used.size < 920 && i<10000; i++) {
  const words = i%2 ? tr : en
  const word = pick(words)
  const suffix = chars(1+index(3),digits)
  const sym = pick(symbols)
  if (buckets[0].length < targets[0]) add(chars(2+index(2),i%3 ? digits : alphabet))
  if (buckets[1].length < targets[1]) add(chars(3+index(2),alphabet)+suffix)
  if (buckets[2].length < targets[2]) add(chars(5+index(2),alphabet)+sym+suffix)
  if (i<450) {
    add(word+suffix)
    add(word+sym+pick(words)+suffix)
    add(word+sym+chars(2,alphabet)+suffix)
  }
  if (buckets[3].length < targets[3]) add(chars(8,alphabet)+suffix+sym)
  if (buckets[4].length < targets[4]) add(chars(12+index(13),alphabet+digits)+sym+suffix)
}
if (used.size !== 920) throw Error('Insufficient coverage')
const invalid = [
  '', 'Mavi Deniz','Amber Lake','Bir Kuş','Two Words',' Çınar','River ','Kırmızı Elma',
  'Ay🌙','Kite🪁','Şehir🏙️','Snow❄️','Güneş☀️','Çiçek🌷',
  'Cafeé','Niño','Straße','Pêche','Åland','東京','قمر','Зима','Αθήνα','서울','草木','हवा',
  ...[129,130,132,135].map(n => chars(n,alphabet+digits)),
]
const values = shuffle([...buckets.flat(),...buckets.flatMap(b=>shuffle([...b]).slice(0,10)),...invalid])
const stats = summarize(analyzeBatch(values))
if (stats.total !== 1000 || stats.valid !== 970 || stats.duplicates !== 50) throw Error('Invalid dataset')
const lines = ['id,sample',...values.map((v,i)=>[i+1,v].join(','))]
writeFileSync(new URL('demo.csv',import.meta.url),lines.join('\r\n')+'\r\n')
console.log(JSON.stringify(stats))
