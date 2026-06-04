import { useState } from 'react'

export default function StructurePanel({ data }) {
  const [tab, setTab] = useState('id')
  if (!data) return null

  const struktur = tab === 'id' ? data.penjelasan_struktur_id : data.penjelasan_struktur_ar
  const catatan = tab === 'id' ? data.catatan_umum_id : data.catatan_umum_ar

  return (
    <section className="rounded-2xl border border-gold/30 bg-gradient-to-br from-teal to-teal-dark p-5 text-cream shadow-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StarIcon />
          <div>
            <p className="text-xs uppercase tracking-wide text-cream/60">Jenis Jumlah</p>
            <p className="text-lg font-bold capitalize text-gold-light">
              {data.jenis_jumlah || '-'}
            </p>
          </div>
        </div>

        {/* Tab toggle */}
        <div className="flex rounded-lg bg-black/20 p-1 text-sm">
          <TabBtn active={tab === 'id'} onClick={() => setTab('id')}>
            Indonesia
          </TabBtn>
          <TabBtn active={tab === 'ar'} onClick={() => setTab('ar')}>
            <span className="font-amiri text-base">العربية</span>
          </TabBtn>
        </div>
      </div>

      {struktur && (
        <div className="rounded-xl bg-black/15 p-4">
          {tab === 'ar' ? (
            <p dir="rtl" className="font-amiri text-xl leading-loose">
              {struktur}
            </p>
          ) : (
            <p className="font-lora leading-relaxed text-cream/90">{struktur}</p>
          )}
        </div>
      )}

      {catatan && (
        <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm">
          <span className="font-semibold text-gold-light">Catatan: </span>
          {tab === 'ar' ? (
            <span dir="rtl" className="font-amiri text-lg">
              {catatan}
            </span>
          ) : (
            <span className="text-cream/90">{catatan}</span>
          )}
        </div>
      )}
    </section>
  )
}

function TabBtn({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1 font-medium transition ${
        active ? 'bg-gold text-teal-dark' : 'text-cream/70 hover:text-cream'
      }`}
    >
      {children}
    </button>
  )
}

function StarIcon() {
  return (
    <svg className="h-8 w-8 text-gold-light" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 12a5 5 0 11-3.6-4.8 6 6 0 100 9.6A5 5 0 0117 12z" opacity="0.9" />
      <path d="M19 3l.7 1.8L21.5 5.5l-1.8.7L19 8l-.7-1.8L16.5 5.5l1.8-.7z" />
    </svg>
  )
}
