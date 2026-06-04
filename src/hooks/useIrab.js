import { useState, useCallback, useRef, useEffect } from 'react'
import { getCached, setCached } from '../utils/irabCache'

const TIMEOUT_MS = 45000
const MAX_AUTO_RETRY = 2

// Memanggil proxy /api/irab dengan cache (hemat kuota) + auto-retry saat rate-limit.
export function useIrab() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isRateLimit, setIsRateLimit] = useState(false)
  const [rateLimitInfo, setRateLimitInfo] = useState(null) // { limit, retryAfter }
  const [willAutoRetry, setWillAutoRetry] = useState(false)

  const lastReq = useRef(null)
  const attemptsRef = useRef(0)
  const retryTimer = useRef(null)
  const fnRef = useRef(null)

  const clearRetry = () => {
    if (retryTimer.current) {
      clearTimeout(retryTimer.current)
      retryTimer.current = null
    }
  }

  const analyzeIrab = useCallback(async (req, _auto = false) => {
    const kalimat = (req?.kalimat || '').trim()
    const mode = req?.mode === 'paragraf' ? 'paragraf' : 'tunggal'
    const konteks = req?.konteks || ''
    if (!kalimat) return
    lastReq.current = { kalimat, mode, konteks }
    if (!_auto) {
      attemptsRef.current = 0
      clearRetry()
    }

    setLoading(true)
    setError(null)
    setIsRateLimit(false)
    setRateLimitInfo(null)
    setWillAutoRetry(false)
    setData(null)

    // 1) Cek cache lebih dulu (tanpa panggil API → hemat kuota & instan).
    const cached = getCached(kalimat, mode, konteks)
    if (cached) {
      setData({ ...cached, _fromCache: true, _usage: null })
      setLoading(false)
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

    try {
      const response = await fetch('/api/irab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kalimat, mode, konteks }),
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
          // Auto-retry terbatas saat kena rate-limit.
          if (attemptsRef.current < MAX_AUTO_RETRY && result?.retryAfter) {
            attemptsRef.current += 1
            setWillAutoRetry(true)
            clearRetry()
            retryTimer.current = setTimeout(
              () => fnRef.current?.(lastReq.current, true),
              (result.retryAfter + 1) * 1000,
            )
          }
        }
        throw new Error(result?.error || `HTTP error ${response.status}`)
      }

      const valid =
        result?.mode === 'paragraf'
          ? Array.isArray(result?.kalimat) && result.kalimat.length > 0
          : Array.isArray(result?.irab) && result.irab.length > 0
      if (!valid) throw new Error("Hasil i'rab tidak lengkap. Coba lagi.")

      attemptsRef.current = 0
      setCached(kalimat, mode, konteks, result) // 2) simpan ke cache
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

  // Simpan referensi fungsi terbaru untuk dipanggil dari setTimeout auto-retry.
  fnRef.current = analyzeIrab

  useEffect(() => () => clearRetry(), [])

  const retry = useCallback(
    () => {
      if (lastReq.current) analyzeIrab(lastReq.current)
    },
    [analyzeIrab],
  )

  const reset = useCallback(() => {
    clearRetry()
    setData(null)
    setError(null)
    setIsRateLimit(false)
    setRateLimitInfo(null)
    setWillAutoRetry(false)
  }, [])

  return {
    data,
    loading,
    error,
    isRateLimit,
    rateLimitInfo,
    willAutoRetry,
    analyzeIrab,
    retry,
    reset,
  }
}
