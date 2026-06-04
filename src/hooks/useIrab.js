import { useState, useCallback, useRef } from 'react'

const TIMEOUT_MS = 45000

// Memanggil proxy kita sendiri (/api/irab) — BUKAN langsung ke Gemini.
// Proxy mengembalikan JSON i'rab yang sudah di-parse (mode "tunggal" atau "paragraf").
export function useIrab() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isRateLimit, setIsRateLimit] = useState(false)
  const [rateLimitInfo, setRateLimitInfo] = useState(null) // { limit, retryAfter }
  const lastReq = useRef(null)

  const analyzeIrab = useCallback(async ({ kalimat, mode = 'tunggal', konteks = '' }) => {
    const trimmed = (kalimat || '').trim()
    if (!trimmed) return
    lastReq.current = { kalimat: trimmed, mode, konteks }

    setLoading(true)
    setError(null)
    setIsRateLimit(false)
    setRateLimitInfo(null)
    setData(null)

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

    try {
      const response = await fetch('/api/irab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kalimat: trimmed, mode, konteks }),
        signal: controller.signal,
      })

      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('Respons server tidak valid (bukan JSON).')
      }

      if (!response.ok) {
        if (response.status === 429) {
          setIsRateLimit(true)
          setRateLimitInfo({ limit: result?.limit ?? null, retryAfter: result?.retryAfter ?? null })
        }
        throw new Error(result?.error || `HTTP error ${response.status}`)
      }

      // Validasi sesuai mode.
      const valid =
        result?.mode === 'paragraf'
          ? Array.isArray(result?.kalimat) && result.kalimat.length > 0
          : Array.isArray(result?.irab) && result.irab.length > 0
      if (!valid) {
        throw new Error("Hasil i'rab tidak lengkap. Coba lagi.")
      }

      setData(result)
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Permintaan melebihi batas waktu (timeout). Coba lagi.')
      } else {
        setError(err.message || 'Terjadi kesalahan. Coba lagi.')
      }
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }, [])

  const retry = useCallback(() => {
    if (lastReq.current) analyzeIrab(lastReq.current)
  }, [analyzeIrab])

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setIsRateLimit(false)
  }, [])

  return { data, loading, error, isRateLimit, rateLimitInfo, analyzeIrab, retry, reset }
}
