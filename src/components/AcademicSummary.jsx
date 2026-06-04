import { useState } from 'react'
import { copyToClipboard } from '../utils/clipboard'

// Panel "Ringkasan untuk Export" — paragraf akademik siap skripsi/laporan.
export default function AcademicSummary({ text, title = 'Ringkasan Akademik' }) {
  const [copied, setCopied] = useState(false)
  if (!text) return null

  async function handleCopy() {
    const ok = await copyToClipboard(text)
    setCopied(ok)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="rounded-2xl border border-gold/30 bg-white/80 dark:bg-darkcard/80 p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold text-teal-dark dark:text-cream">
          📄 {title}
          <span className="text-[11px] font-normal text-teal/50 dark:text-cream/40">
            (siap untuk skripsi/makalah)
          </span>
        </h3>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-gold/40 px-3 py-1.5 text-xs font-medium text-teal-dark dark:text-gold-light transition hover:bg-gold/10"
        >
          {copied ? '✓ Tersalin' : '📋 Salin'}
        </button>
      </div>
      <p className="font-lora text-[15px] leading-relaxed text-teal-dark/90 dark:text-cream/80">
        {text}
      </p>
    </section>
  )
}
