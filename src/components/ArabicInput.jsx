import { useState, useRef, useEffect } from 'react'
import { EXAMPLE_SENTENCES } from '../constants/examples'
import { countArabicChars, validateSentence } from '../utils/validation'

export default function ArabicInput({
  value,
  onChange,
  onSubmit,
  loading,
  konteks = '',
  onKonteksChange,
  mode = 'auto',
  onModeChange,
  autoMode = 'tunggal',
  onAddHarakat,
  harakatLoading = false,
}) {
  const [showExamples, setShowExamples] = useState(false)
  const [shake, setShake] = useState(false)
  const [localError, setLocalError] = useState('')
  const [showKonteks, setShowKonteks] = useState(false)
  const dropdownRef = useRef(null)
  const taRef = useRef(null)

  const charCount = countArabicChars(value)
  const isEmpty = !value.trim()

  // Tutup dropdown saat klik di luar.
  useEffect(() => {
    function handler(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowExamples(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function triggerShake() {
    setShake(true)
    setTimeout(() => setShake(false), 450)
  }

  function handleSubmit() {
    const result = validateSentence(value)
    if (!result.ok) {
      setLocalError(result.message)
      triggerShake()
      return
    }
    setLocalError('')
    onSubmit(value.trim())
  }

  function pickExample(text) {
    onChange(text)
    setShowExamples(false)
    setLocalError('')
    taRef.current?.focus()
  }

  function handleKeyDown(e) {
    // Ctrl/Cmd + Enter untuk submit.
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="w-full">
      <div
        className={`relative rounded-2xl border-2 bg-white/80 dark:bg-darkcard/80 shadow-sm transition-all
          ${shake ? 'animate-shake border-rose-400' : 'border-gold/40 focus-within:border-gold'}`}
      >
        <textarea
          ref={taRef}
          dir="rtl"
          lang="ar"
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            if (localError) setLocalError('')
          }}
          onKeyDown={handleKeyDown}
          placeholder="اُكْتُبِ الْجُمْلَةَ الْعَرَبِيَّةَ هُنَا..."
          rows={3}
          className="w-full resize-y bg-transparent px-5 py-4 font-amiri text-[28px] leading-relaxed
            text-teal-dark dark:text-cream placeholder:text-teal/30 dark:placeholder:text-cream/30
            focus:outline-none rounded-2xl"
          style={{ minHeight: 120 }}
        />

        {/* Counter + clear */}
        <div className="flex items-center justify-between px-5 pb-2 text-xs text-teal/60 dark:text-cream/50">
          <span>{charCount} huruf Arab</span>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('')
                setLocalError('')
                taRef.current?.focus()
              }}
              className="rounded px-2 py-1 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition"
            >
              ✕ Bersihkan
            </button>
          )}
        </div>
      </div>

      {localError && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{localError}</p>
      )}

      {/* Aksi */}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || isEmpty}
          className="group inline-flex items-center gap-2 rounded-xl bg-teal px-6 py-3 font-semibold text-cream
            shadow-md transition-all hover:bg-teal-light disabled:cursor-not-allowed disabled:opacity-50
            ring-1 ring-gold/40"
        >
          {loading ? (
            <>
              <Spinner /> Memproses...
            </>
          ) : (
            <>
              <span className="font-amiri text-xl">إِعْرَاب</span>
              <span className="text-cream/60">·</span>
              <span>I'rab Sekarang</span>
            </>
          )}
        </button>

        {/* Dropdown contoh */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setShowExamples((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-gold/10 px-4 py-3
              font-medium text-teal-dark dark:text-gold-light transition hover:bg-gold/20"
          >
            📖 Contoh Kalimat
            <span className={`transition ${showExamples ? 'rotate-180' : ''}`}>▾</span>
          </button>

          {showExamples && (
            <div
              className="absolute z-20 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-gold/30
                bg-white dark:bg-darkcard shadow-xl"
            >
              <ul className="max-h-80 overflow-y-auto py-1">
                {EXAMPLE_SENTENCES.map((ex, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => pickExample(ex.text)}
                      className="flex w-full flex-col items-end gap-0.5 px-4 py-2.5 text-right
                        hover:bg-gold/10 transition border-b border-gold/5 last:border-0"
                    >
                      <span dir="rtl" className="font-amiri text-xl text-teal-dark dark:text-cream">
                        {ex.text}
                      </span>
                      <span dir="ltr" className="text-[11px] text-teal/50 dark:text-cream/40">
                        {ex.pola}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Tambah harakat otomatis */}
        {onAddHarakat && (
          <button
            type="button"
            onClick={() => onAddHarakat(value)}
            disabled={isEmpty || harakatLoading || loading}
            title="Lengkapi harakat (tashkil) teks Arab"
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/30 px-3 py-3 text-sm
              text-teal-dark dark:text-gold-light transition hover:bg-gold/10 disabled:opacity-50"
          >
            {harakatLoading ? (
              <>
                <Spinner /> Memberi harakat…
              </>
            ) : (
              <>ﹷ Tambah Harakat</>
            )}
          </button>
        )}

        {/* Toggle konteks */}
        <button
          type="button"
          onClick={() => setShowKonteks((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gold/30 px-3 py-3 text-sm
            text-teal-dark dark:text-gold-light transition hover:bg-gold/10"
        >
          🏷️ Sumber {konteks ? '✓' : ''}
        </button>
      </div>

      {/* Field konteks/sumber (opsional) */}
      {showKonteks && (
        <input
          type="text"
          value={konteks}
          onChange={(e) => onKonteksChange?.(e.target.value)}
          placeholder="Sumber/konteks opsional — cth: QS Al-Baqarah:255, Hadits Bukhari, bab Marfu'at..."
          className="mt-2 w-full rounded-xl border border-gold/30 bg-white/70 dark:bg-darkcard/70 px-4 py-2.5
            text-sm text-teal-dark dark:text-cream placeholder:text-teal/40 focus:border-gold focus:outline-none"
        />
      )}

      {/* Pemilih mode */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-teal/60 dark:text-cream/50">Mode:</span>
        <div className="flex rounded-lg border border-gold/30 p-0.5">
          {[
            { v: 'auto', label: `Otomatis (${autoMode === 'paragraf' ? 'Paragraf' : 'Tunggal'})` },
            { v: 'tunggal', label: 'Tunggal' },
            { v: 'paragraf', label: 'Paragraf' },
          ].map((m) => (
            <button
              key={m.v}
              type="button"
              onClick={() => onModeChange?.(m.v)}
              className={`rounded-md px-3 py-1 font-medium transition ${
                mode === m.v
                  ? 'bg-teal text-cream'
                  : 'text-teal-dark dark:text-cream/70 hover:bg-gold/10'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
