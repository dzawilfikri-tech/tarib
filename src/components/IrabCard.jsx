import { useState } from 'react'
import { getColor } from '../constants/irabColors'
import SpeakButton from './SpeakButton'

export default function IrabCard({ word, index, id }) {
  const [showCatatan, setShowCatatan] = useState(false)
  const c = getColor(word.warna_kategori)

  const hasCatatan = word.catatan_id || word.catatan_ar

  return (
    <article
      id={id}
      dir="ltr"
      style={{ animationDelay: `${Math.min(index * 60, 600)}ms` }}
      className={`scroll-mt-24 animate-slide-up rounded-xl border-l-[6px] ${c.border} ${c.bg}
        bg-white/90 dark:bg-darkcard/90 p-4 shadow-sm ring-1 ring-black/5 dark:ring-white/5
        transition hover:shadow-md`}
    >
      {/* Header: kata + transliterasi + makna */}
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className={c.badge}>{word.jenis_kalimah}</Badge>
          {word.status_irab && word.status_irab !== 'tidak ada i\'rab' && (
            <Badge className={c.chip}>{word.status_irab}</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <SpeakButton text={word.kata} size="sm" />
          <div className="text-right">
            <div dir="rtl" className="font-amiri text-[32px] leading-tight text-teal-dark dark:text-cream">
              {word.kata}
            </div>
            {word.transliterasi && (
              <div className="text-xs italic text-teal/60 dark:text-cream/50">{word.transliterasi}</div>
            )}
          </div>
        </div>
      </header>

      {/* Kedudukan + makna */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        {word.kedudukan && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-teal-dark dark:text-gold-light">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${c.dot}`} />
            {word.kedudukan}
          </span>
        )}
        {word.makna && (
          <span className="text-teal/70 dark:text-cream/60">“{word.makna}”</span>
        )}
      </div>

      {/* Sharaf: akar kata & wazan */}
      {(word.akar_kata || word.wazan) && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          {word.akar_kata && (
            <span className="inline-flex items-center gap-1 rounded-md bg-teal/5 dark:bg-white/5 px-2 py-1">
              <span className="text-teal/50 dark:text-cream/40">Akar:</span>
              <span dir="rtl" className="font-amiri text-base text-teal-dark dark:text-cream tracking-widest">
                {word.akar_kata}
              </span>
            </span>
          )}
          {word.wazan && (
            <span className="inline-flex items-center gap-1 rounded-md bg-teal/5 dark:bg-white/5 px-2 py-1">
              <span className="text-teal/50 dark:text-cream/40">Wazan:</span>
              <span dir="rtl" className="font-amiri text-base text-teal-dark dark:text-cream">
                {word.wazan}
              </span>
            </span>
          )}
        </div>
      )}

      {/* Penjelasan Arab */}
      {word.penjelasan_arab && (
        <Section title="الإِعْرَاب" titleClass="font-amiri text-base">
          <p dir="rtl" className="rounded-lg bg-black/[0.04] dark:bg-white/[0.04] p-3 font-amiri text-xl leading-loose text-teal-dark dark:text-cream">
            {word.penjelasan_arab}
          </p>
        </Section>
      )}

      {/* Penjelasan Indonesia */}
      {word.penjelasan_indonesia && (
        <Section title="Penjelasan Indonesia">
          <p className="font-lora text-[15px] leading-relaxed text-teal-dark/90 dark:text-cream/80">
            {word.penjelasan_indonesia}
          </p>
        </Section>
      )}

      {/* Catatan (expand) */}
      {hasCatatan && (
        <div className="mt-3 border-t border-black/5 dark:border-white/5 pt-2">
          <button
            type="button"
            onClick={() => setShowCatatan((s) => !s)}
            className="flex items-center gap-1 text-xs font-medium text-gold-dark dark:text-gold-light hover:underline"
          >
            <span className={`transition ${showCatatan ? 'rotate-90' : ''}`}>▸</span>
            Catatan tambahan
          </button>
          {showCatatan && (
            <div className="mt-2 space-y-1 text-sm">
              {word.catatan_ar && (
                <p dir="rtl" className="font-amiri text-base text-teal/80 dark:text-cream/70">
                  {word.catatan_ar}
                </p>
              )}
              {word.catatan_id && (
                <p className="text-teal/70 dark:text-cream/60">{word.catatan_id}</p>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  )
}

function Badge({ children, className = '' }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${className}`}>
      {children}
    </span>
  )
}

function Section({ title, titleClass = '', children }) {
  return (
    <div className="mb-3 last:mb-0">
      <h4 className={`mb-1 text-[11px] font-bold uppercase tracking-wide text-teal/50 dark:text-cream/40 ${titleClass}`}>
        {title}
      </h4>
      {children}
    </div>
  )
}
