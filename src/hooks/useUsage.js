import { useState, useCallback, useEffect } from 'react'

// Pelacak pemakaian token & permintaan per hari (localStorage, reset otomatis tiap hari).
// Catatan: Gemini tidak menyediakan API "sisa kuota", jadi ini melacak KONSUMSI,
// bukan sisa. Info limit asli ditangkap dari respons error 429 Google.
const KEY = 'tarib-usage'

function today() {
  return new Date().toISOString().slice(0, 10)
}

function fresh() {
  return {
    date: today(),
    requests: 0,
    promptTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    last: null, // { prompt, output, total }
    rateLimit: null, // { limit, retryAfter, at }
  }
}

function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY))
    if (r && r.date === today()) return r
  } catch {
    // abaikan
  }
  return fresh()
}

export function useUsage() {
  const [u, setU] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(u))
    } catch {
      // storage penuh/tak tersedia
    }
  }, [u])

  // Catat pemakaian dari usageMetadata Gemini.
  const record = useCallback((meta) => {
    if (!meta) return
    const p = meta.promptTokenCount || 0
    const o = meta.candidatesTokenCount || 0
    const t = meta.totalTokenCount || p + o
    setU((prev) => {
      const base = prev.date === today() ? prev : fresh()
      return {
        ...base,
        requests: base.requests + 1,
        promptTokens: base.promptTokens + p,
        outputTokens: base.outputTokens + o,
        totalTokens: base.totalTokens + t,
        last: { prompt: p, output: o, total: t },
      }
    })
  }, [])

  // Catat info limit saat kena rate-limit (429).
  const recordRateLimit = useCallback((info) => {
    if (!info) return
    setU((prev) => ({
      ...(prev.date === today() ? prev : fresh()),
      rateLimit: { limit: info.limit ?? null, retryAfter: info.retryAfter ?? null, at: Date.now() },
    }))
  }, [])

  const clear = useCallback(() => setU(fresh()), [])

  return { ...u, record, recordRateLimit, clear }
}
