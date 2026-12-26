const day = 86400
const year = 365 * day
const ranges = [
  [1, 'Bir saniyeden az', 'Under a second'],
  [60, 'Saniyeler', 'Seconds'],
  [3600, 'Dakikalar', 'Minutes'],
  [day, 'Saatler', 'Hours'],
  [7 * day, 'Günler', 'Days'],
  [30 * day, 'Haftalar', 'Weeks'],
  [year, 'Aylar', 'Months'],
  [10 * year, '1–9 yıl', '1–9 years'],
  [100 * year, '10–99 yıl', '10–99 years'],
  [Infinity, '100 yıl veya daha fazla', '100 years or more'],
]

export function durationLabel(seconds, lang) {
  if (!Number.isFinite(seconds) || seconds < 0) return '—'
  return ranges.find(([limit]) => seconds < limit)[lang === 'tr' ? 1 : 2]
}
