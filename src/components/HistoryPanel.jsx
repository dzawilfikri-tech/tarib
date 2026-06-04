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

export default function HistoryPanel({ items, onLoad, onRemove, onClear }) {
  if (!items.length) return null

  return (
    <section className="rounded-2xl border border-gold/30 bg-white/70 dark:bg-darkcard/70 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-teal-dark dark:text-cream">
          🕘 Riwayat <span className="text-xs font-normal text-teal/50">({items.length})</span>
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-rose-500 hover:underline"
        >
          Hapus semua
        </button>
      </div>

      <ul className="space-y-2">
        {items.map((it) => (
          <li
            key={it.id}
            className="group flex items-center gap-2 rounded-lg border border-gold/10 bg-cream/50 dark:bg-darkbg/40 p-2"
          >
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
              className="rounded p-1 text-teal/40 opacity-0 transition hover:text-rose-500 group-hover:opacity-100"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
