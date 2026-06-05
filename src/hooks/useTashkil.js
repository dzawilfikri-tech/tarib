import { useState, useCallback } from 'react'

// Memanggil /api/tashkil untuk melengkapi harakat teks Arab.
export function useTashkil() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const addHarakat = useCallback(async (teks) => {
    const t = (teks || '').trim()
    if (!t) return null
    setLoading(true)
    setError(null)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 30000)
    try {
      const r = await fetch('/api/tashkil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teks: t }),
        signal: controller.signal,
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data?.error || `HTTP ${r.status}`)
      return data.teks || null
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Timeout. Coba lagi.' : err.message)
      return null
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }, [])

  return { addHarakat, loading, error }
}
