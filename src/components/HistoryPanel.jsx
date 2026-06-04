import { useState, useMemo } from 'react'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export default function HistoryPanel({ items, onLoad, onToggleFavorite, onRemove, onClear }) {
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? items.filter(
          (it) =>
            it.kalimat.toLowerCase().includes(q) ||
            (it.jenis || '').toLowerCase().includes(q),
        )
      : items
    // Favorit di atas, lalu terbaru.
    return [...filtered].sort((a, b) => {
      if (a.favorit !== b.favorit) return a.favorit ? -1 : 1
      return new Date(b.tanggal) - new Date(a.tanggal)
    })
  }, [items, query])

  if (!items.length) return null
  const hasNonFav = items.some((it) => !it.favorit)

  return (
    <section className="rounded-2xl border border-gold/30 bg-white/70 dark:bg-darkcard/70 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-teal-dark dark:text-cream">
          🕘 Riwayat <span className="text-xs font-normal text-teal/50">({items.length})</span>
        </h3>
        {hasNonFav && (
          <button
            type="button"
            onClick={onClear}
            title="Hapus semua kecuali favorit"
            className="text-xs text-rose-500 hover:underline"
          >
            Hapus (kecuali ⭐)
          </button>
        )}
      </div>

      {items.length > 3 && (
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari riwayat…"
          className="mb-3 w-full rounded-lg border border-gold/30 bg-transparent px-3 py-1.5 text-sm
            text-teal-dark dark:text-cream placeholder:text-teal/40 focus:border-gold focus:outline-none"
        />
      )}

      <ul className="space-y-2">
        {visible.map((it) => (
          <li
            key={it.id}
            className="group flex items-center gap-1.5 rounded-lg border border-gold/10 bg-cream/50 dark:bg-darkbg/40 p-2"
          >
            <button
              type="button"
              onClick={() => onToggleFavorite(it.id)}
              aria-label={it.favorit ? 'Hapus favorit' : 'Tandai favorit'}
              title={it.favorit ? 'Hapus dari favorit' : 'Tandai favorit'}
              className={`flex-shrink-0 rounded p-1 transition ${
                it.favorit
                  ? 'text-gold'
                  : 'text-teal/30 hover:text-gold opacity-60 group-hover:opacity-100'
              }`}
            >
              {it.favorit ? '★' : '☆'}
            </button>

            <button
              type="button"
              onClick={() => onLoad(it)}
              className="flex flex-1 flex-col items-end gap-0.5 text-right"
            >
              <span dir="rtl" className="font-amiri text-lg text-teal-dark dark:text-cream line-clamp-1">
                {it.kalimat}
              </span>
              <span dir="ltr" className="text-[11px] text-teal/50 dark:text-cream/40">
                {it.jenis} · {formatDate(it.tanggal)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onRemove(it.id)}
              aria-label="Hapus"
              className="flex-shrink-0 rounded p-1 text-teal/40 opacity-0 transition hover:text-rose-500 group-hover:opacity-100"
            >
              ✕
            </button>
          </li>
        ))}
        {!visible.length && (
          <li className="py-2 text-center text-sm text-teal/50 dark:text-cream/40">
            Tidak ada yang cocok.
          </li>
        )}
      </ul>
    </section>
  )
}
