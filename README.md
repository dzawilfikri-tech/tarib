# تَعْرِيب (Ta'rib) — Website I'rab Otomatis Bahasa Arab

Aplikasi web interaktif untuk **meng-i'rab** (analisis tata bahasa nahwu) setiap kata
dalam kalimat bahasa Arab secara otomatis. Output **bilingual** (penjelasan Arab + Indonesia),
mengikuti metodologi buku _"Mulakhkhash Qawa'id Al-Lughah Al-'Arabiyyah"_ karya **Fuad Nikma**.

Ditenagai **Google Gemini API** dengan **Vercel Serverless Function** sebagai proxy aman
(API key tidak pernah terekspos ke browser).

## ✨ Fitur

- Input kalimat Arab (RTL, font Amiri) + 10 contoh kalimat siap pakai
- **Dua mode** (deteksi otomatis ≤2 kalimat → tunggal, >2 → paragraf; bisa di-override):
  - **Tunggal:** kartu i'rab per kata bilingual + ringkasan akademik (siap skripsi) + catatan
    penting (ambiguitas i'rab, pendapat Bashriyyun/Kufiyyun, kaidah kunci)
  - **Paragraf:** i'rab per kalimat + ringkasan teks (tema, pola, kohesi) + statistik
    (total kalimat/kata, kata ambigu) + ringkasan akademik teks
- Field **sumber/konteks** opsional untuk mempertajam analisis (ayat, hadits, bab kitab)
- Visualisasi kalimat berwarna per kategori — klik kata untuk loncat ke kartunya
- Panel struktur kalimat (jenis jumlah + penjelasan, tab Arab/Indonesia)
- **Mode Belajar** (kuis): tebak kedudukan tiap kata + skor (mode tunggal)
- **Export:** salin teks (ID/Arab) + **Download PDF** (lewat dialog cetak browser — Arab/RTL rapi)
- Riwayat 10 kalimat terakhir (sessionStorage)
- Disclaimer AI, mode gelap/terang, responsive mobile-first, loading skeleton, error handling

## 🚀 Menjalankan secara lokal

Butuh **Node.js 18+** saja. Endpoint `/api/irab` dijembatani ke dev server Vite lewat
plugin lokal di `vite.config.js`, jadi **cukup `npm run dev`** — tidak perlu `vercel dev`.

```bash
# 1. Install dependencies
npm install

# 2. Set API key
#    Salin .env.example -> .env.local lalu isi GEMINI_API_KEY
#    Dapatkan gratis di https://aistudio.google.com

# 3. Jalankan (frontend + /api/irab sekaligus)
npm run dev
```

> Catatan: `vercel dev` punya konflik dengan cara Vite menyajikan `index.html`
> (error "Failed to parse source for import analysis"). Karena itu local dev memakai
> `npm run dev` + plugin bridge di `vite.config.js`. Di produksi, Vercel tetap memakai
> `api/irab.js` sebagai serverless function secara otomatis (bridge hanya aktif saat dev).

## ☁️ Deploy ke Vercel

1. Push repo ke GitHub, lalu **Import Project** di [vercel.com](https://vercel.com).
2. Vercel mendeteksi Vite secara otomatis (folder `api/` jadi serverless functions).
3. **Settings → Environment Variables** → tambahkan:
   - `GEMINI_API_KEY` = API key kamu
   - (opsional) `GEMINI_MODEL` = `gemini-2.5-flash`
4. Deploy. Selesai.

## 🔑 Mendapatkan Gemini API Key (gratis)

1. Buka <https://aistudio.google.com>
2. Login akun Google → **Get API Key** → **Create API key**
3. Simpan sebagai `GEMINI_API_KEY` di `.env.local`

Free tier `gemini-2.5-flash`: ±15 req/menit, ribuan req/hari — cukup untuk penggunaan kasual.

## 🗂️ Struktur

```
api/irab.js              Proxy ke Gemini (SYSTEM_PROMPT + parse JSON) — API key di sini
src/
  components/            ArabicInput, IrabCard, ColoredSentence, StructurePanel, QuizCard, ...
  hooks/                 useIrab, useDarkMode, useHistory
  utils/                 validation, clipboard
  constants/             irabColors (mapping warna), examples (kalimat uji)
  App.jsx                Orkestrasi seluruh aplikasi
```

## 🎨 Kategori warna i'rab

| Warna   | Kedudukan                                            |
| ------- | ---------------------------------------------------- |
| Hijau   | Mubtada', Isim Kāna, Isim Inna                        |
| Biru    | Khabar, Fā'il, Nāib Fā'il                             |
| Oranye  | Maf'ūl (bih, muthlaq, liajlih, ma'ah, fīh)           |
| Merah   | Harf (semua jenis)                                   |
| Ungu    | Tābi' — Na'at, 'Athaf, Taukīd, Badal                 |
| Abu-abu | Fi'il (semua jenis)                                  |
| Kuning  | Hāl, Tamyīz, Mustatsnā, Munādā                       |
| Coklat  | Mudhāf Ilaih                                          |

---

Dibuat dengan React + Vite + Tailwind CSS.
