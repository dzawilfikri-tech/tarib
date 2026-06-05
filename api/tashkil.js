// /api/tashkil.js — menambahkan harakat (tashkil) penuh ke teks Arab via Gemini.
// API key tetap aman di server.

const SYSTEM_PROMPT = `أنت خبير في الإملاء والتشكيل العربي.
Tugasmu: berikan HARAKAT (tashkil) LENGKAP pada teks Arab yang diberikan, sesuai kaidah nahwu/sharaf yang benar.

Aturan:
- Kembalikan HANYA JSON valid: {"teks": "<teks Arab dengan harakat lengkap>"}.
- Jangan ubah huruf/kata, jangan terjemahkan, jangan menambah/mengurangi kata.
- Beri harakat pada SEMUA huruf yang perlu (termasuk i'rab akhir kata sesuai konteks kalimat).
- Tanpa markdown, tanpa teks lain di luar JSON.`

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
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const body = await readBody(req)
  const teks = (body.teks || '').trim()
  if (!teks) return res.status(400).json({ error: 'Teks diperlukan' })

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY belum di-set.' })

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: `Beri harakat lengkap: ${teks}` }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    })
    const data = await r.json()
    if (!r.ok) {
      const msg = data?.error?.message || 'Gemini API error'
      const retryMatch = /retry in ([\d.]+)\s*s/i.exec(msg)
      return res.status(r.status).json({
        error: msg,
        retryAfter: retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : null,
      })
    }
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const clean = raw.replace(/```json\s*|\s*```/g, '').trim()
    let parsed
    try {
      parsed = JSON.parse(clean)
    } catch {
      return res.status(502).json({ error: 'Gagal mem-parse hasil tashkil.' })
    }
    if (!parsed?.teks) return res.status(502).json({ error: 'Hasil tashkil kosong.' })
    return res.status(200).json({ teks: parsed.teks })
  } catch (error) {
    return res.status(500).json({ error: 'Server error', message: error.message })
  }
}
