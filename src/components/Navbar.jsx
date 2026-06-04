export default function Navbar({ dark, onToggleDark, quizMode, onToggleQuiz, hasResult }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-cream/85 dark:bg-darkbg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal text-gold-light shadow ring-1 ring-gold/40">
            <span className="font-amiri text-2xl">ع</span>
          </div>
          <div className="leading-tight">
            <h1 className="font-amiri text-2xl text-teal-dark dark:text-cream">تَعْرِيب</h1>
            <p className="text-[11px] text-teal/60 dark:text-cream/50">I'rab Otomatis Bahasa Arab</p>
          </div>
        </div>

        {/* Aksi */}
        <div className="flex items-center gap-2">
          {hasResult && (
            <button
              type="button"
              onClick={onToggleQuiz}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition
                ${
                  quizMode
                    ? 'bg-gold text-teal-dark shadow'
                    : 'border border-gold/40 text-teal-dark dark:text-gold-light hover:bg-gold/10'
                }`}
            >
              🎓 Mode Belajar
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDark}
            aria-label="Ganti tema"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/40
              text-teal-dark dark:text-gold-light transition hover:bg-gold/10"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>

      {/* Mode Belajar toggle untuk mobile */}
      {hasResult && (
        <div className="sm:hidden border-t border-gold/10 px-4 py-2">
          <button
            type="button"
            onClick={onToggleQuiz}
            className={`w-full rounded-lg px-3 py-2 text-sm font-medium transition ${
              quizMode ? 'bg-gold text-teal-dark' : 'border border-gold/40 text-teal-dark dark:text-gold-light'
            }`}
          >
            🎓 Mode Belajar {quizMode ? '(Aktif)' : ''}
          </button>
        </div>
      )}
    </header>
  )
}

function SunIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
    </svg>
  )
}
