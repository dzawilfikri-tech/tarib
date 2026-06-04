import { useState, useEffect } from 'react'

export default function ErrorBanner({ message, isRateLimit, seconds, willAutoRetry, onRetry }) {
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (!isRateLimit) return
    setCountdown(seconds || 30)
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isRateLimit, seconds, message])

  const canRetry = !isRateLimit || countdown === 0

  return (
    <div className="rounded-xl border border-rose-300 bg-rose-50 dark:border-rose-700/50 dark:bg-rose-900/30 p-4">
      <div className="flex items-start gap-3">
        <span className="text-xl">⚠️</span>
        <div className="flex-1">
          <p className="font-semibold text-rose-700 dark:text-rose-300">Terjadi kesalahan</p>
          <p className="mt-0.5 text-sm text-rose-600 dark:text-rose-400">{message}</p>
          {isRateLimit && countdown > 0 && (
            <p className="mt-1 text-xs text-rose-500">
              Batas permintaan API tercapai.{' '}
              {willAutoRetry
                ? `Akan dicoba ulang otomatis dalam ${countdown} detik…`
                : `Coba lagi dalam ${countdown} detik.`}
            </p>
          )}
          {isRateLimit && countdown === 0 && willAutoRetry && (
            <p className="mt-1 text-xs text-rose-500">Mencoba ulang…</p>
          )}
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={!canRetry}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white
              transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ↻ Coba lagi
          </button>
        )}
      </div>
    </div>
  )
}
