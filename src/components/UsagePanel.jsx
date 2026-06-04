import { useState, useEffect } from 'react'

function fmt(n) {
  return (n || 0).toLocaleString('id-ID')
}

// Hitung mundur sisa waktu rate-limit (kapan bisa coba lagi).
function useCountdown(rateLimit) {
  const [left, setLeft] = useState(0)
  useEffect(() => {
    if (!rateLimit?.retryAfter || !rateLimit?.at) {
      setLeft(0)
      return
    }
    const tick = () => {
      const elapsed = (Date.now() - rateLimit.at) / 1000
      setLeft(Math.max(0, Math.ceil(rateLimit.retryAfter - elapsed)))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [rateLimit])
  return left
}

export default function UsagePanel({ usage }) {
  const { requests, promptTokens, outputTokens, totalTokens, last, rateLimit, clear } = usage
  const cooldown = useCountdown(rateLimit)

  return (
    <details className="rounded-xl border border-gold/20 bg-white/50 dark:bg-darkcard/50 p-3 text-sm">
      <summary className="cursor-pointer font-medium text-teal-dark dark:text-cream/80">
        📊 Pemakaian token hari ini
        {requests > 0 && (
          <span className="ml-1 font-normal text-teal/60 dark:text-cream/50">
            · {requests} permintaan · {fmt(totalTokens)} token
          </span>
        )}
      </summary>

      <div className="mt-3 space-y-3">
        {/* Ringkasan hari ini */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Permintaan" value={fmt(requests)} />
          <Stat label="Token total" value={fmt(totalTokens)} />
          <Stat label="Token input" value={fmt(promptTokens)} />
          <Stat label="Token output" value={fmt(outputTokens)} />
        </div>

        {last && (
          <p className="text-xs text-teal/70 dark:text-cream/60">
            Permintaan terakhir: {fmt(last.prompt)} input + {fmt(last.output)} output ={' '}
            <strong>{fmt(last.total)}</strong> token.
          </p>
        )}

        {/* Info limit dari Google (saat kena rate-limit) */}
        {rateLimit && (
          <div className="rounded-lg border border-amber-300/60 bg-amber-50/70 dark:border-amber-700/40 dark:bg-amber-900/20 p-2 text-xs text-amber-800 dark:text-amber-200">
            ⚠️ Limit free tier terakhir tercapai
            {rateLimit.limit != null && <> (limit {rateLimit.limit})</>}.{' '}
            {cooldown > 0 ? (
              <>Bisa coba lagi dalam <strong>{cooldown} detik</strong>.</>
            ) : (
              <>Seharusnya sudah bisa dipakai lagi sekarang.</>
            )}
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-teal/50 dark:text-cream/40">
          Catatan: Gemini tidak menyediakan angka "sisa kuota" yang bisa diambil otomatis — yang
          ditampilkan di sini adalah <strong>jumlah yang sudah dipakai hari ini</strong> (reset
          otomatis tiap hari). Untuk kuota/limit pasti, cek dashboard di{' '}
          <a
            href="https://aistudio.google.com"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-gold-dark"
          >
            aistudio.google.com
          </a>
          .
        </p>

        {requests > 0 && (
          <button
            type="button"
            onClick={clear}
            className="text-xs text-rose-500 hover:underline"
          >
            Reset penghitung
          </button>
        )}
      </div>
    </details>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg bg-teal/5 dark:bg-white/5 p-2 text-center">
      <div className="text-lg font-bold text-gold-dark dark:text-gold-light">{value}</div>
      <div className="text-[11px] text-teal/60 dark:text-cream/50">{label}</div>
    </div>
  )
}
