import { useState } from 'react'
import { getColor } from '../constants/irabColors'

// Normalisasi jawaban untuk perbandingan longgar.
function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/['’`-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export default function QuizCard({ word, index, id, onScored }) {
  const [guess, setGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [correct, setCorrect] = useState(false)
  const c = getColor(word.warna_kategori)

  function check() {
    if (revealed) return
    const answer = norm(word.kedudukan)
    const g = norm(guess)
    const isCorrect = g.length > 0 && (answer.includes(g) || g.includes(answer))
    setCorrect(isCorrect)
    setRevealed(true)
    onScored?.(index, isCorrect)
  }

  function reveal() {
    if (revealed) return
    setRevealed(true)
    setCorrect(false)
    onScored?.(index, false)
  }

  return (
    <article
      id={id}
      dir="ltr"
      className={`scroll-mt-24 rounded-xl border-l-[6px] ${c.border} bg-white/90 dark:bg-darkcard/90
        p-4 shadow-sm ring-1 ring-black/5 dark:ring-white/5`}
    >
      <div className="mb-3 text-right">
        <div dir="rtl" className="font-amiri text-[32px] leading-tight text-teal-dark dark:text-cream">
          {word.kata}
        </div>
        {word.transliterasi && (
          <div className="text-xs italic text-teal/60 dark:text-cream/50">{word.transliterasi}</div>
        )}
      </div>

      {!revealed ? (
        <div className="space-y-2">
          <label className="text-sm font-medium text-teal-dark dark:text-cream/80">
            Apa kedudukan kata ini?
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && check()}
              placeholder="cth: Mubtada', Fa'il..."
              className="flex-1 rounded-lg border border-gold/40 bg-transparent px-3 py-2 text-sm
                text-teal-dark dark:text-cream focus:border-gold focus:outline-none"
            />
            <button
              type="button"
              onClick={check}
              className="rounded-lg bg-teal px-3 py-2 text-sm font-medium text-cream hover:bg-teal-light"
            >
              Cek
            </button>
          </div>
          <button
            type="button"
            onClick={reveal}
            className="text-xs text-gold-dark dark:text-gold-light hover:underline"
          >
            Lihat jawaban
          </button>
        </div>
      ) : (
        <div className="animate-flip space-y-2">
          <div
            className={`rounded-lg p-2 text-sm font-semibold ${
              correct
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'
            }`}
          >
            {correct ? '✓ Benar!' : '✗ Belum tepat'} — Kedudukan:{' '}
            <span className="font-bold">{word.kedudukan}</span>
          </div>
          {word.penjelasan_indonesia && (
            <p className="font-lora text-sm leading-relaxed text-teal-dark/80 dark:text-cream/70">
              {word.penjelasan_indonesia}
            </p>
          )}
        </div>
      )}
    </article>
  )
}
