// Panel "Ringkasan Teks" untuk mode paragraf (tema, pola, kohesi).
export default function TextSummary({ ringkasan }) {
  if (!ringkasan) return null

  const rows = [
    { label: 'Tema utama', value: ringkasan.tema_utama },
    { label: 'Pola dominan', value: ringkasan.pola_dominan },
    { label: 'Hubungan antar kalimat', value: ringkasan.hubungan_antar_kalimat },
  ].filter((r) => r.value)

  return (
    <section className="rounded-2xl border border-gold/30 bg-gradient-to-br from-teal to-teal-dark p-5 text-cream shadow-md">
      <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-gold-light">
        🌙 Ringkasan Teks
      </h3>
      <dl className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="rounded-lg bg-black/15 p-3">
            <dt className="text-xs uppercase tracking-wide text-cream/60">{r.label}</dt>
            <dd className="mt-0.5 font-lora capitalize text-cream/90">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
