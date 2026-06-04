import { useState } from 'react'
import { getColor } from '../constants/irabColors'
import SpeakButton from './SpeakButton'

// cardId harus konsisten dengan IrabCard agar scroll bekerja.
// si = indeks kalimat (0 untuk mode tunggal), wi = indeks kata.
export const wordCardId = (si, wi) => `irab-card-${si}-${wi}`

export default function ColoredSentence({ data, sentenceIndex = 0, onWordActive }) {
  const [hovered, setHovered] = useState(null)

  if (!data?.irab) return null

  const sentenceText = data.jumlah || data.irab.map((w) => w.kata).join(' ')

  function goToCard(i) {
    const el = document.getElementById(wordCardId(sentenceIndex, i))
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('ring-2', 'ring-gold')
      setTimeout(() => el.classList.remove('ring-2', 'ring-gold'), 1200)
    }
    onWordActive?.(i)
  }

  return (
    <div className="rounded-2xl border border-gold/30 bg-white/70 dark:bg-darkcard/70 p-5 shadow-sm">
      <p
        dir="rtl"
        className="flex flex-wrap justify-center gap-x-1.5 gap-y-3 font-amiri text-[36px] leading-loose"
      >
        {data.irab.map((w, i) => {
          const c = getColor(w.warna_kategori)
          return (
            <span key={i} className="relative inline-block">
              <button
                type="button"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => goToCard(i)}
                className={`rounded-lg px-2 py-0.5 transition-all hover:scale-105 ${c.chip}
                  text-teal-dark dark:text-cream`}
              >
                {w.kata}
              </button>

              {/* Tooltip mini */}
              {hovered === i && w.kedudukan && (
                <span
                  dir="ltr"
                  className="absolute left-1/2 top-full z-30 mt-1 -translate-x-1/2 whitespace-nowrap
                    rounded-md bg-teal-dark px-2 py-1 text-xs font-medium text-cream shadow-lg"
                >
                  {w.kedudukan}
                </span>
              )}
            </span>
          )
        })}
      </p>

      <div className="mt-4 flex items-center justify-center gap-3">
        <SpeakButton text={sentenceText} />
        {data.terjemahan && (
          <p className="font-lora italic text-teal/70 dark:text-cream/60">“{data.terjemahan}”</p>
        )}
      </div>
    </div>
  )
}
