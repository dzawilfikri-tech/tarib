// Validasi input kalimat Arab.

const ARABIC_RE = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/

export const MAX_WORDS = 60

// Hitung hanya karakter Arab (tanpa harakat/tanwin sekadar info ke user).
export function countArabicChars(text) {
  const matches = String(text || '').match(
    /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g,
  )
  return matches ? matches.length : 0
}

export function countWords(text) {
  const t = String(text || '').trim()
  if (!t) return 0
  return t.split(/\s+/).filter(Boolean).length
}

export function hasArabic(text) {
  return ARABIC_RE.test(String(text || ''))
}

// Hitung jumlah kalimat secara heuristik (pemisah: . ! ? ؟ ۔ titik koma, baris baru).
export function countSentences(text) {
  const parts = String(text || '')
    .split(/[.!?؟۔؛\n\r]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return Math.max(parts.length, 1)
}

// Deteksi mode otomatis sesuai aturan dokumen: <=2 kalimat → tunggal, selain itu → paragraf.
export function detectMode(text) {
  return countSentences(text) > 2 ? 'paragraf' : 'tunggal'
}

// Kembalikan { ok, message } — message diisi bila tidak valid.
export function validateSentence(text) {
  const t = String(text || '').trim()
  if (!t) return { ok: false, message: 'Masukkan kalimat terlebih dahulu.' }
  if (!hasArabic(t))
    return { ok: false, message: 'Masukkan kalimat dalam bahasa Arab.' }
  if (countWords(t) > MAX_WORDS)
    return {
      ok: false,
      message: `Kalimat terlalu panjang (maks ${MAX_WORDS} kata). Pecah menjadi beberapa kalimat.`,
    }
  return { ok: true, message: '' }
}
