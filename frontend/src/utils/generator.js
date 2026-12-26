export function randomIndex(size) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 2 ** 32) throw new RangeError('Invalid range')
  const buffer = new Uint32Array(1)
  const limit = 2 ** 32 - (2 ** 32 % size)
  do { crypto.getRandomValues(buffer) } while (buffer[0] >= limit)
  return buffer[0] % size
}

export const groups = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digit: '0123456789',
  symbol: '!@#$%&*?',
}
const all = Object.keys(groups)
const pick = chars => chars[randomIndex(chars.length)]

export function genOne(length, selected = all) {
  if (!Number.isInteger(length) || length < 8 || length > 64) throw new RangeError('Invalid length')
  if (!selected.length || selected.some(key => !all.includes(key))) throw new RangeError('Invalid groups')
  const sets = [...new Set(selected)].map(key => groups[key])
  const pool = sets.join('')
  const chars = sets.map(pick)
  while (chars.length < length) chars.push(pick(pool))
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

export function generateBatch(length, count, selected) {
  if (!Number.isInteger(count) || count < 1 || count > 10) throw new RangeError('Invalid count')
  return Array.from({ length: count }, () => genOne(length, selected))
}

// Local word pools. Draw each word independently with Web Crypto.
const words = {
  tr: 'Ada Ağaç Akşam Altın Arı Aslan Ay Ayna Ayva Bal Balık Bahçe Başak Beyaz Bisiklet Buz Bulut Bülbül Ceviz Cam Çam Çay Çiçek Çilek Çimen Çizgi Çöl Dağ Dal Defter Deniz Dere Duman Dünya Elma Erik Ev Fener Fındık Fil Gemi Gece Geyik Gök Göl Gölge Gül Gün Güneş Gümüş Hava Işık İnci İpek Kalem Kedi Kekik Kış Kitap Kivi Kiraz Kıyı Kır Köprü Kum Kuş Kutu Küp Lale Limon Mavi Martı Masa Meşe Meyve Mor Mum Müzik Nar Nehir Orman Ördek Papatya Park Pazar Pencere Pınar Renk Rüzgar Saat Sabah Sahil Sarı Ses Sıcak Sis Süt Şafak Şehir Şeker Taş Tilki Toprak Turna Turuncu Uçak Üzüm Vadi Yağmur Yaprak Yaz Yelken Yeşil Yıldız Yol Zeytin Zil Zürafa Armut At Bebek Beyazlık Ceylan Çatı Düğme Fırça Gitar Halı İğne Kabuk Kar Kartal Kaya Köy Mantar Mercan Nane Pembe Perde Resim Serçe Tavşan Tohum Uçurtma Yamaç'.split(' '),
  en: 'Apple Ant Anchor Ash Amber Brook Bird Birch Bell Bike Blue Boat Bridge Bay Book Box Bee Cloud Cake Cedar Cherry Clover Coral Cup Clay Cat Coast Cold Cone Crane Dew Dawn Deer Dream Drum Duck Dune Dust Earth Elm Egg Fire Fern Field Fish Forest Fox Frog Frost Fruit Gold Gate Glass Green Hill Harbor House Honey Ice Iris Jade June Kite Lake Lamp Leaf Lime Light Lion Lily Maple Mint Moon Moss Mouse Night Nest North Oak Ocean Olive Orange Owl Peach Pine Pear Paper Pink Pearl Plum Pond Rain Reed Red Rock River Rose Sand Sea Seed Ship Sky Snow Song Shell South Star Stone Sun Swan Tea Tree Tiger Train Tent Town Tulip Valley Wave Wind Wood Wolf World Yellow Zebra Garden Mossy Brush Chair Clock Coin Cotton Desk Door Echo Feather Flame Flute Flower Grass Hat Key Ladder Milk Mountain Note Pen Piano Ring Rope Silver Spring Table Water West Winter'.split(' '),
}

export function makeAlternatives(plan, lang) {
  const { balanced, extended, wordCount } = plan
  if (![balanced,extended,wordCount].every(Number.isInteger) ||
      balanced < 16 || balanced > 32 || extended <= balanced || extended > 64 ||
      wordCount < 8 || wordCount > 10) throw new RangeError('Invalid plan')
  const phrase = Array.from({length:wordCount},()=>pick(words[lang])).join('-')
  const suffix = Array.from({length:4},()=>pick(groups.digit)).join('')
  return [genOne(balanced),genOne(extended),phrase+'-'+suffix]
}
