// Tampilan khusus cetak → "Save as PDF" lewat dialog print browser.
// Pendekatan ini paling andal untuk Arab (browser merender Amiri + RTL dengan benar,
// tanpa perlu embedding font/shaping manual seperti pada jsPDF).
// Disembunyikan di layar (hidden) dan hanya tampil saat print (print:block).

function tanggalSekarang() {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function IrabTable({ irab }) {
  return (
    <table className="w-full border-collapse text-[11px]" style={{ color: '#111' }}>
      <thead>
        <tr style={{ background: '#1B4F6B', color: '#fff' }}>
          <th className="border border-gray-400 p-1">No</th>
          <th className="border border-gray-400 p-1">Kata</th>
          <th className="border border-gray-400 p-1">Kedudukan</th>
          <th className="border border-gray-400 p-1">Tanda I'rab</th>
          <th className="border border-gray-400 p-1">Penjelasan (ID)</th>
          <th className="border border-gray-400 p-1">الإعراب</th>
        </tr>
      </thead>
      <tbody>
        {irab.map((w, i) => (
          <tr key={i}>
            <td className="border border-gray-400 p-1 text-center">{i + 1}</td>
            <td
              className="border border-gray-400 p-1 text-center font-amiri text-lg"
              dir="rtl"
            >
              {w.kata}
            </td>
            <td className="border border-gray-400 p-1">{w.kedudukan}</td>
            <td className="border border-gray-400 p-1">{w.tanda_irab_id || w.status_irab}</td>
            <td className="border border-gray-400 p-1">{w.penjelasan_indonesia}</td>
            <td className="border border-gray-400 p-1 font-amiri text-sm" dir="rtl">
              {w.penjelasan_arab}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function PrintView({ result, konteks }) {
  if (!result) return null
  const isParagraf = result.mode === 'paragraf'

  return (
    <div
      className="hidden print:block"
      style={{ background: '#fff', color: '#111', padding: '0 4mm' }}
    >
      {/* Header */}
      <div style={{ borderBottom: '2px solid #1B4F6B', paddingBottom: 8, marginBottom: 12 }}>
        <h1 className="font-amiri" style={{ fontSize: 22, color: '#1B4F6B', margin: 0 }}>
          تَعْرِيب — Hasil I'rab
        </h1>
        <p style={{ fontSize: 11, margin: '2px 0 0' }}>
          Tanggal: {tanggalSekarang()}
          {konteks ? ` · Sumber: ${konteks}` : ''}
          {` · Mode: ${isParagraf ? 'Paragraf' : 'Kalimat tunggal'}`}
        </p>
      </div>

      {isParagraf ? (
        <>
          {result.kalimat.map((s, si) => (
            <div key={si} style={{ marginBottom: 16, pageBreakInside: 'avoid' }}>
              <h2 className="font-amiri" style={{ fontSize: 16, color: '#1B4F6B' }} dir="rtl">
                Kalimat [{si + 1}]: {s.jumlah}
              </h2>
              {s.terjemahan && (
                <p style={{ fontSize: 11, fontStyle: 'italic' }}>“{s.terjemahan}”</p>
              )}
              <IrabTable irab={s.irab || []} />
              {s.penjelasan_struktur_id && (
                <p style={{ fontSize: 11, marginTop: 4 }}>
                  <strong>Susunan:</strong> {s.penjelasan_struktur_id}
                </p>
              )}
            </div>
          ))}

          {result.ringkasan_teks?.catatan_akademik && (
            <div style={{ marginTop: 12, pageBreakInside: 'avoid' }}>
              <h3 style={{ fontSize: 13, color: '#1B4F6B' }}>Ringkasan Akademik</h3>
              <p style={{ fontSize: 11 }}>{result.ringkasan_teks.catatan_akademik}</p>
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="font-amiri" style={{ fontSize: 18, color: '#1B4F6B' }} dir="rtl">
            {result.jumlah}
          </h2>
          {result.terjemahan && (
            <p style={{ fontSize: 11, fontStyle: 'italic' }}>“{result.terjemahan}”</p>
          )}
          <IrabTable irab={result.irab || []} />

          {result.penjelasan_struktur_id && (
            <p style={{ fontSize: 11, marginTop: 6 }}>
              <strong>Susunan:</strong> {result.penjelasan_struktur_id}
            </p>
          )}
          {result.catatan_penting_id && (
            <p style={{ fontSize: 11, marginTop: 4 }}>
              <strong>Catatan penting:</strong> {result.catatan_penting_id}
            </p>
          )}
          {result.ringkasan_akademik && (
            <div style={{ marginTop: 10, pageBreakInside: 'avoid' }}>
              <h3 style={{ fontSize: 13, color: '#1B4F6B' }}>Ringkasan Akademik</h3>
              <p style={{ fontSize: 11 }}>{result.ringkasan_akademik}</p>
            </div>
          )}
        </>
      )}

      <div
        style={{
          borderTop: '1px solid #C9A84C',
          marginTop: 16,
          paddingTop: 6,
          fontSize: 9,
          color: '#555',
        }}
      >
        Dianalisis menggunakan تَعْرِيب (Ta'rib) — dibantu AI, perlu verifikasi guru/ustadz.
      </div>
    </div>
  )
}
