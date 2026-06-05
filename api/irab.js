// /api/irab.js — Vercel Node Serverless Function (proxy ke Google Gemini API)
// API key AMAN: hanya ada di server (env variable), tidak pernah terekspos ke browser.
//
// Dua mode:
//   - "tunggal"  : 1–2 kalimat  → analisis detail per kata + ringkasan akademik
//   - "paragraf" : >2 kalimat   → i'rab per kalimat + ringkasan teks + statistik

const SHARED_RULES = `ATURAN WARNA (warna_kategori) untuk setiap kata:
- hijau   = mubtada', isim kana, isim inna
- biru    = khabar, khabar kana, khabar inna, fa'il, naib fa'il
- oranye  = semua maf'ul (bih, muthlaq, liajlih, ma'ah, fih/zharaf)
- merah   = harf (semua jenis)
- ungu    = tabi' — na'at, 'athaf, taukid, badal
- abu-abu = fi'il (semua jenis)
- kuning  = hal, tamyiz, mustatsna, munada
- coklat  = mudhaf ilaih

ATURAN PENJELASAN ARAB:
1. Gunakan ungkapan nahwu baku ulama (rujukan: Alfiyah Ibn Malik, Al-Ajrumiyyah, Syarah Ibn Aqil).
2. Contoh: "فَاعِلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ الظَّاهِرَةُ عَلَى آخِرِهِ".
3. Untuk isim mabni: "مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ/نَصْبٍ/جَرٍّ [الوظيفة]".
4. Untuk harf: selalu tambahkan "لَا مَحَلَّ لَهُ مِنَ الْإِعْرَابِ".
5. Untuk tanda i'rab berupa huruf (asmaul khamsah, af'alul khamsah, mutsanna, jamak mudzakkar salim) jelaskan eksplisit.

ATURAN AKURASI (PENTING):
1. Gaya bahasa formal-ilmiah, cocok untuk skripsi/karya akademik.
2. JANGAN mengarang i'rab — akurasi lebih penting daripada kelengkapan.
3. Jika sebuah kata bisa punya lebih dari satu i'rab, sebutkan semua kemungkinan; jika ada
   perbedaan ulama (mis. Bashriyyun vs Kufiyyun), sebutkan ringkas.
4. Jika konteks diberikan pengguna (sumber ayat/hadits/bab kitab), gunakan untuk mempertajam analisis.`

const SINGLE_PROMPT = `أَنْتَ مُعَلِّمٌ مُتَخَصِّصٌ فِي النَّحْوِ الْعَرَبِيِّ. (You are a specialist Arabic grammar/nahwu teacher.)
Tugas: i'rab detail, sistematis, akurat untuk SATU (atau dua) kalimat Arab.

Return ONLY a valid JSON object in this EXACT structure (no markdown, no extra text):

{
  "mode": "tunggal",
  "jumlah": "kalimat Arab asli dengan harakat",
  "jenis_jumlah": "ismiyah | fi'liyah | syarthiyah | syibhul jumlah | majhul | gabungan",
  "terjemahan": "terjemahan Bahasa Indonesia",
  "penjelasan_struktur_ar": "شرح مختصر بالعربية لتركيب الجملة",
  "penjelasan_struktur_id": "Penjelasan singkat struktur kalimat (jenis, struktur inti, klausa bersarang/jumlah fi mahall bila ada)",
  "irab": [
    {
      "kata": "kata Arab dengan harakat lengkap",
      "transliterasi": "transliterasi latin",
      "makna": "arti kata (Indonesia)",
      "jenis_kalimah": "isim | fi'il | harf",
      "sub_jenis": "mis: isim mufrad / fi'il madhi / harf jarr / isim mabni dhamir",
      "akar_kata": "akar/jadzr kata huruf demi huruf dipisah spasi (mis: 'ك ت ب'). Untuk kata MUSYTAQ atau FI'IL saja; kosongkan '' untuk harf, dhamir, & isim jamid/'alam.",
      "wazan": "pola/wazan sharaf (mis: 'فَعَلَ' / 'فَاعِل' / 'مَفْعُول' / 'فَعِيل' / 'مُفْعِل'). Kosongkan '' bila tidak relevan (harf/jamid).",
      "penjelasan_arab": "الإعراب الكامل بالعربية بألفاظ النحاة",
      "penjelasan_indonesia": "penjelasan i'rab lengkap & ilmiah (Indonesia)",
      "kedudukan": "Mubtada' | Khabar | Fa'il | Naib Fa'il | Maf'ul Bih | Maf'ul Muthlaq | Maf'ul Liajlih | Maf'ul Ma'ah | Zharaf | Hal | Mustatsna | Munada | Tamyiz | Isim Kana | Khabar Kana | Isim Inna | Khabar Inna | Mudhaf Ilaih | Na'at | 'Athaf | Taukid | Badal | Harf | Fi'il",
      "status_irab": "marfu' | manshub | majrur | majzum | mabni | tidak ada i'rab",
      "tanda_irab_ar": "الضَّمَّةُ الظَّاهِرَةُ | الْفَتْحَةُ الظَّاهِرَةُ | الْكَسْرَةُ الظَّاهِرَةُ | الضَّمَّةُ الْمُقَدَّرَةُ | الْأَلِفُ | الْوَاوُ | الْيَاءُ | السُّكُونُ | ...",
      "tanda_irab_id": "dhammah yang tampak (rafa') | fathah yang tampak (nashb) | kasrah yang tampak (jar) | sukun (jazm) | alif | wau | ya' | ...",
      "mabni_detail": "jika mabni: mabni 'alal fathah/sukun/kasrah/dhammah",
      "catatan_ar": "ملاحظة إضافية بالعربية (opsional)",
      "catatan_id": "catatan tambahan / ambiguitas kata ini (opsional)",
      "warna_kategori": "hijau | biru | oranye | merah | ungu | abu-abu | kuning | coklat"
    }
  ],
  "catatan_penting_id": "CATATAN PENTING: kata yang sering salah dipahami i'rabnya, ambiguitas i'rab (sebutkan semua kemungkinan + pendapat ulama Bashriyyun/Kufiyyun bila berbeda), dan kaidah nahwu kunci yang berlaku di kalimat ini.",
  "catatan_penting_ar": "ملاحظات نحوية مهمة بالعربية (المواضع المشكلة والخلاف النحوي إن وجد)",
  "ringkasan_akademik": "Ringkasan SATU paragraf Bahasa Indonesia, formal-ilmiah, menjelaskan kalimat ini secara keseluruhan — siap dicantumkan langsung ke skripsi/laporan akademik.",
  "pohon": {
    "label": "label simpul (mis: 'Jumlah Fi'liyah' / 'Jumlah Ismiyah' / 'Jar-Majrur' / 'Mudhaf-Mudhaf Ilaih')",
    "kata": "kata Arab bila simpul ini satu kata (mis: 'ذَهَبَ'); kosongkan '' bila simpul gabungan",
    "anak": [
      { "label": "fungsi/kedudukan anak (mis: 'Fi'il' / 'Fa'il' / 'Maf'ul Bih')", "kata": "kata Arab", "anak": [] }
    ]
  }
}

ATURAN POHON: "pohon" adalah representasi pohon struktur sintaksis kalimat (i'rab tree).
Akar = jenis jumlah; cabang = unsur utama (mubtada'-khabar atau fi'il-fa'il-maf'ul, dst);
jar-majrur & idhafah jadi satu simpul bercabang. Tiap simpul punya "label", "kata" (bila kata tunggal), dan "anak" (array, [] bila daun).

${SHARED_RULES}`

const PARAGRAPH_PROMPT = `أَنْتَ مُعَلِّمٌ مُتَخَصِّصٌ فِي النَّحْوِ الْعَرَبِيِّ. (Arabic grammar specialist.)
Tugas: i'rab teks Arab yang terdiri dari BEBERAPA kalimat. Pisahkan teks menjadi kalimat individual, lalu i'rab tiap kalimat.

Return ONLY a valid JSON object in this EXACT structure (no markdown, no extra text):

{
  "mode": "paragraf",
  "teks_asli": "seluruh teks Arab asli",
  "kalimat": [
    {
      "jumlah": "kalimat Arab dengan harakat",
      "jenis_jumlah": "ismiyah | fi'liyah | syarthiyah | syibhul jumlah | majhul | gabungan",
      "terjemahan": "terjemahan Indonesia",
      "penjelasan_struktur_id": "pola & struktur kalimat (Indonesia)",
      "penjelasan_struktur_ar": "شرح التركيب بالعربية",
      "hubungan": "hubungan dengan kalimat sebelumnya bila ada (mis: jawab syarat, 'athaf dengan wau/fa); kosongkan bila tidak ada",
      "irab": [
        {
          "kata": "kata Arab dengan harakat",
          "transliterasi": "transliterasi latin",
          "makna": "arti (Indonesia)",
          "jenis_kalimah": "isim | fi'il | harf",
          "sub_jenis": "mis: isim mufrad / fi'il madhi / harf jarr",
          "akar_kata": "akar/jadzr dipisah spasi (mis: 'ك ت ب') untuk musytaq/fi'il; '' untuk harf/jamid",
          "wazan": "wazan sharaf (mis: 'فَعَلَ'/'فَاعِل'); '' bila tak relevan",
          "penjelasan_arab": "الإعراب بألفاظ النحاة",
          "penjelasan_indonesia": "penjelasan i'rab (Indonesia)",
          "kedudukan": "Mubtada' | Khabar | Fa'il | Maf'ul Bih | Mudhaf Ilaih | Harf | Fi'il | ... (istilah nahwu standar)",
          "status_irab": "marfu' | manshub | majrur | majzum | mabni | tidak ada i'rab",
          "tanda_irab_ar": "الضمة الظاهرة | ...",
          "tanda_irab_id": "dhammah yang tampak | ...",
          "catatan_id": "ambiguitas bila ada (opsional)",
          "warna_kategori": "hijau | biru | oranye | merah | ungu | abu-abu | kuning | coklat"
        }
      ],
      "pohon": {
        "label": "label simpul akar (mis: 'Jumlah Fi'liyah')",
        "kata": "",
        "anak": [ { "label": "fungsi anak", "kata": "kata Arab", "anak": [] } ]
      }
    }
  ],
  "ringkasan_teks": {
    "tema_utama": "tema/topik teks",
    "pola_dominan": "jumlah ismiyah | fi'liyah | campuran",
    "hubungan_antar_kalimat": "penjelasan kohesi & koherensi antar kalimat",
    "catatan_akademik": "ringkasan SATU paragraf formal-ilmiah, siap pakai untuk skripsi/makalah"
  },
  "statistik": {
    "total_kalimat": 0,
    "total_kata": 0,
    "kata_ambigu": ["daftar kata yang i'rabnya ambigu, kosongkan [] bila tidak ada"]
  }
}

ATURAN MODE PARAGRAF:
- Kata yang sama muncul di kalimat berbeda: analisis ULANG sesuai kedudukannya masing-masing.
- Konsistenkan terminologi nahwu di seluruh analisis.
- Isi total_kalimat & total_kata dengan angka yang benar.

${SHARED_RULES}`

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body.length) {
    try {
      return JSON.parse(req.body)
    } catch {
      return {}
    }
  }
  return await new Promise((resolve) => {
    let raw = ''
    req.on('data', (chunk) => (raw += chunk))
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        resolve({})
      }
    })
    req.on('error', () => resolve({}))
  })
}

export default async function handler(req, res) {
  setCors(res)

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Method not allowed' })

  const body = await readBody(req)
  const kalimat = (body.kalimat || '').trim()
  const konteks = (body.konteks || '').trim()
  const mode = body.mode === 'paragraf' ? 'paragraf' : 'tunggal'
  if (!kalimat) return res.status(400).json({ error: 'Kalimat diperlukan' })

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey)
    return res.status(500).json({
      error:
        'GEMINI_API_KEY belum di-set. Tambahkan di .env.local (lokal) atau Environment Variables (Vercel).',
    })

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

  const systemPrompt = mode === 'paragraf' ? PARAGRAPH_PROMPT : SINGLE_PROMPT
  const konteksLine = konteks ? `\nKonteks/sumber: ${konteks}` : ''
  const userText =
    mode === 'paragraf'
      ? `I'rab teks Arab berikut per kalimat:${konteksLine}\n\n${kalimat}`
      : `I'rab kalimat berikut:${konteksLine}\n\n${kalimat}`

  try {
    const geminiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userText }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: mode === 'paragraf' ? 16384 : 8192,
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    })

    const data = await geminiRes.json()

    if (!geminiRes.ok) {
      const msg = data?.error?.message || 'Gemini API error'
      // Ambil info kuota yang dikirim Google (sumber kebenaran untuk limit & waktu reset).
      const retryMatch = /retry in ([\d.]+)\s*s/i.exec(msg)
      const limitMatch = /limit:\s*(\d+)/i.exec(msg)
      return res.status(geminiRes.status).json({
        error: msg,
        retryAfter: retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : null,
        limit: limitMatch ? Number(limitMatch[1]) : null,
      })
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    if (!rawText) {
      const reason = data?.candidates?.[0]?.finishReason
      return res.status(502).json({
        error:
          reason === 'MAX_TOKENS'
            ? 'Respons Gemini terpotong (teks terlalu panjang). Coba teks lebih pendek atau pecah per bagian.'
            : 'Gemini tidak mengembalikan hasil.',
      })
    }

    const cleanText = rawText.replace(/```json\s*|\s*```/g, '').trim()

    let parsed
    try {
      parsed = JSON.parse(cleanText)
    } catch {
      return res.status(502).json({
        error: 'Gagal mem-parse JSON dari Gemini.',
        raw: cleanText.slice(0, 500),
      })
    }

    // Sertakan info pemakaian token (dari Gemini) agar frontend bisa melacak konsumsi.
    parsed._usage = data.usageMetadata || null
    return res.status(200).json(parsed)
  } catch (error) {
    return res
      .status(500)
      .json({ error: 'Server error', message: error.message })
  }
}
