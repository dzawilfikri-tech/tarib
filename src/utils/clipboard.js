// Helper copy ke clipboard dengan fallback untuk browser lama / non-HTTPS.
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // lanjut ke fallback
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

function wordLines(w, lang, i) {
  const lines = [`━━━ KATA ${i + 1} ━━━`, `Kata: ${w.kata || ''}`]
  if (lang === 'id') {
    if (w.transliterasi) lines.push(`Transliterasi: ${w.transliterasi}`)
    if (w.makna) lines.push(`Makna: ${w.makna}`)
    if (w.akar_kata) lines.push(`Akar kata: ${w.akar_kata}`)
    if (w.wazan) lines.push(`Wazan: ${w.wazan}`)
    if (w.kedudukan) lines.push(`Kedudukan: ${w.kedudukan}`)
    if (w.tanda_irab_id) lines.push(`Tanda I'rab: ${w.tanda_irab_id}`)
    lines.push(`I'rab: ${w.penjelasan_indonesia || ''}`)
    if (w.catatan_id) lines.push(`Catatan: ${w.catatan_id}`)
  } else {
    lines.push(`الإعراب: ${w.penjelasan_arab || ''}`)
    if (w.catatan_ar) lines.push(`ملاحظة: ${w.catatan_ar}`)
  }
  return lines
}

// Bangun teks export dari data i'rab (mendukung mode tunggal & paragraf).
export function buildExportText(data, lang = 'id') {
  if (!data) return ''
  const lines = []

  if (data.mode === 'paragraf' && Array.isArray(data.kalimat)) {
    lines.push(`النص / Teks: ${data.teks_asli || ''}`)
    lines.push('')
    data.kalimat.forEach((s, si) => {
      lines.push(`══════ KALIMAT [${si + 1}] ══════`)
      lines.push(`${s.jumlah || ''}`)
      if (s.terjemahan) lines.push(`Terjemahan: ${s.terjemahan}`)
      lines.push('')
      ;(s.irab || []).forEach((w, i) => lines.push(...wordLines(w, lang, i), ''))
    })
    if (data.ringkasan_teks?.catatan_akademik)
      lines.push(`📄 Ringkasan akademik: ${data.ringkasan_teks.catatan_akademik}`)
    return lines.join('\n').trim()
  }

  // Mode tunggal
  lines.push(`الجملة / Kalimat: ${data.jumlah || ''}`)
  if (data.terjemahan) lines.push(`Terjemahan: ${data.terjemahan}`)
  lines.push(`Jenis Jumlah: ${data.jenis_jumlah || '-'}`)
  lines.push('')
  ;(data.irab || []).forEach((w, i) => lines.push(...wordLines(w, lang, i), ''))

  const catatan = lang === 'id' ? data.catatan_penting_id : data.catatan_penting_ar
  if (catatan) lines.push(`Catatan penting: ${catatan}`)
  if (lang === 'id' && data.ringkasan_akademik)
    lines.push('', `📄 Ringkasan akademik: ${data.ringkasan_akademik}`)

  return lines.join('\n').trim()
}
