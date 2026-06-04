// Pelafalan teks Arab via Web Speech API (gratis, bawaan browser, tanpa API tambahan).
let cachedVoice
let voiceResolved = false

function pickArabicVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || []
  return (
    voices.find((v) => /^ar([-_]|$)/i.test(v.lang)) ||
    voices.find((v) => /arabic/i.test(v.name)) ||
    null
  )
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speakArabic(text) {
  if (!isSpeechSupported() || !text) return false
  try {
    const synth = window.speechSynthesis
    synth.cancel() // hentikan ucapan sebelumnya
    if (!voiceResolved) {
      cachedVoice = pickArabicVoice()
      voiceResolved = true
    }
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ar-SA'
    if (cachedVoice) u.voice = cachedVoice
    u.rate = 0.85
    synth.speak(u)
    return true
  } catch {
    return false
  }
}

// Daftar voice kadang dimuat asinkron; perbarui pilihan saat tersedia.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickArabicVoice()
    voiceResolved = true
  }
}
