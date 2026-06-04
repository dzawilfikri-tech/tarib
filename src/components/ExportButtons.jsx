import { useState } from 'react'
import { copyToClipboard, buildExportText } from '../utils/clipboard'

export default function ExportButtons({ data }) {
  const [toast, setToast] = useState('')

  async function handleCopy(lang, label) {
    const text = buildExportText(data, lang)
    const ok = await copyToClipboard(text)
    setToast(ok ? `${label} disalin ✓` : 'Gagal menyalin')
    setTimeout(() => setToast(''), 2000)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => handleCopy('id', 'Teks Indonesia')}
        className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-white/60 dark:bg-darkcard/60
          px-3 py-2 text-sm font-medium text-teal-dark dark:text-gold-light transition hover:bg-gold/10"
      >
        📋 Salin Teks (ID)
      </button>
      <button
        type="button"
        onClick={() => handleCopy('ar', 'Teks Arab')}
        className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-white/60 dark:bg-darkcard/60
          px-3 py-2 text-sm font-medium text-teal-dark dark:text-gold-light transition hover:bg-gold/10"
      >
        📋 نسخ <span className="font-amiri">العربية</span>
      </button>
      {toast && (
        <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 animate-slide-up">
          {toast}
        </span>
      )}
    </div>
  )
}
