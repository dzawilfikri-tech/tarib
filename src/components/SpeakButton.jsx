import { speakArabic, isSpeechSupported } from '../utils/speech'

// Tombol 🔊 untuk melafalkan teks Arab. Tidak dirender bila browser tak mendukung.
export default function SpeakButton({ text, size = 'md', className = '' }) {
  if (!isSpeechSupported() || !text) return null
  const dim = size === 'sm' ? 'h-7 w-7 text-sm' : 'h-9 w-9 text-base'

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        speakArabic(text)
      }}
      title="Dengar pelafalan"
      aria-label="Dengar pelafalan"
      className={`inline-flex flex-shrink-0 items-center justify-center rounded-full border border-gold/40
        text-teal-dark dark:text-gold-light transition hover:bg-gold/15 active:scale-95 ${dim} ${className}`}
    >
      🔊
    </button>
  )
}
