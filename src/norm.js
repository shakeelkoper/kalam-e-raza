// Roman Urdu normaliser: the same rules run on the poems, the dictionary and every query,
// so spelling variants (qabr / kabr, Madina / Madeena, shafa'at / shafaat) meet in the middle.
export function norm(w) {
  let s = w.toLowerCase().replace(/[’'‘`\-]/g, '').replace(/ñ/g, 'n')
  s = s.replace(/q/g, 'k').replace(/w/g, 'v').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ou/g, 'u').replace(/aw/g, 'av')
  s = s.replace(/(.)\1+/g, '$1')
  return s.replace(/aa/g, 'a')
}
export const WORD = /([A-Za-zñ’'‘\-]+)/
export const words = (t) => (t.match(/[A-Za-zñ’'‘\-]+/g) || [])
