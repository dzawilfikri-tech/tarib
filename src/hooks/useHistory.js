import { useState, useCallback, useEffect } from 'react'

// Riwayat persisten (localStorage — tidak hilang saat tab ditutup) + favorit.
// Favorit tidak ikut terpangkas; non-favorit dibatasi MAX_RECENT terbaru.
const KEY = 'tarib-history-v2'
const MAX_RECENT = 20

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // abaikan
  }
}

// Pangkas: simpan semua favorit + maksimal MAX_RECENT non-favorit terbaru.
function prune(items) {
  const fav = items.filter((it) => it.favorit)
  const rest = items.filter((it) => !it.favorit).slice(0, MAX_RECENT)
  // Pertahankan urutan asli (favorit bisa di mana saja) — gabungkan lalu urutkan ulang.
  const keep = new Set([...fav, ...rest].map((it) => it.id))
  return items.filter((it) => keep.has(it.id))
}

export function useHistory() {
  const [items, setItems] = useState(load)

  useEffect(() => {
    persist(items)
  }, [items])

  // Simpan hasil i'rab penuh (mode tunggal: data.jumlah, paragraf: data.teks_asli).
  const add = useCallback((data) => {
    const isParagraf = data?.mode === 'paragraf'
    const kalimat = isParagraf ? data?.teks_asli : data?.jumlah
    if (!kalimat) return
    const jenis = isParagraf
      ? `Paragraf · ${data?.statistik?.total_kalimat ?? data?.kalimat?.length ?? '-'} kalimat`
      : data?.jenis_jumlah || '-'

    setItems((prev) => {
      const existing = prev.find((it) => it.kalimat === kalimat)
      const entry = {
        id: existing?.id || Date.now(),
        kalimat,
        jenis,
        mode: data?.mode || 'tunggal',
        favorit: existing?.favorit || false,
        tanggal: new Date().toISOString(),
        data,
      }
      const without = prev.filter((it) => it.kalimat !== kalimat)
      return prune([entry, ...without])
    })
  }, [])

  const toggleFavorite = useCallback((id) => {
    setItems((prev) =>
      prune(prev.map((it) => (it.id === id ? { ...it, favorit: !it.favorit } : it))),
    )
  }, [])

  const removeOne = useCallback((id) => {
    setItems((prev) => prev.filter((it) => it.id !== id))
  }, [])

  // "Hapus semua" hanya menghapus yang non-favorit; favorit dipertahankan.
  const clearAll = useCallback(() => {
    setItems((prev) => prev.filter((it) => it.favorit))
  }, [])

  return { items, add, toggleFavorite, removeOne, clearAll }
}
