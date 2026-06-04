// Panel statistik i'rab untuk mode paragraf.
export default function Statistics({ stats }) {
  if (!stats) return null
  const ambigu = Array.isArray(stats.kata_ambigu) ? stats.kata_ambigu : []

  return (
    <section className="rounded-2xl border border-gold/30 bg-white/70 dark:bg-darkcard/70 p-5 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 font-semibold text-teal-dark dark:text-cream">
        📊 Statistik I'rab
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Total Kalimat" value={stats.total_kalimat ?? '-'} />
        <Stat label="Total Kata" value={stats.total_kata ?? '-'} />
      </div>
      <div className="mt-3">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal/50 dark:text-cream/40">
          Kata dengan i'rab ambigu
        </p>
        {ambigu.length ? (
          <div className="flex flex-wrap gap-1.5">
            {ambigu.map((k, i) => (
              <span
                key={i}
                dir="rtl"
                className="rounded-full bg-amber-100 px-2.5 py-0.5 font-amiri text-base text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
              >
                {k}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-teal/60 dark:text-cream/50">Tidak ada — i'rab relatif jelas.</p>
        )}
      </div>
    </section>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-teal/5 dark:bg-white/5 p-3 text-center">
      <div className="text-2xl font-bold text-gold-dark dark:text-gold-light">{value}</div>
      <div className="text-xs text-teal/60 dark:text-cream/50">{label}</div>
    </div>
  )
}
