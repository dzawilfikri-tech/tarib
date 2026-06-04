import { useState, useCallback, useEffect } from 'react'

const KEY = 'tarib-history'
const MAX = 10

function load() {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(items) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // storage penuh / tidak tersedia — abaikan
  }
}

export function useHistory() {
  const [items, setItems] = useState(load)

  useEffect(() => {
    persist(items)
  }, [items])

  // Simpan hasil i'rab penuh agar bisa dimuat ulang tanpa panggil API lagi.
  // Mendukung mode tunggal (data.jumlah) & paragraf (data.teks_asli).
  const add = useCallback((data) => {
    const isParagraf = data?.mode === 'paragraf'
    const kalimat = isParagraf ? data?.teks_asli : data?.jumlah
    if (!kalimat) return
    const jenis = isParagraf
      ? `Paragraf · ${data?.statistik?.total_kalimat ?? data?.kalimat?.length ?? '-'} kalimat`
      : data?.jenis_jumlah || '-'
    setItems((prev) => {
      const filtered = prev.filter((it) => it.kalimat !== kalimat)
      const entry = {
        id: Date.now(),
        kalimat,
        jenis,
        mode: data?.mode || 'tunggal',
        tanggal: new Date().toISOString(),
        data,
      }
      return [entry, ...filtered].slice(0, MAX)
    })
  }, [])

  const removeOne = useCallback((id) => {
    setItems((prev) => prev.filter((it) => it.id !== id))
  }, [])

  const clearAll = useCallback(() => setItems([]), [])

  return { items, add, removeOne, clearAll }
}
