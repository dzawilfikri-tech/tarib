// Mapping warna kategori i'rab → kelas Tailwind.
// Mengikuti ATURAN WARNA dari master prompt (Bagian C):
//   hijau   = mubtada', isim kana, isim inna
//   biru    = khabar, khabar kana, khabar inna, fa'il, naib fa'il
//   oranye  = semua maf'ul (bih, muthlaq, liajlih, ma'ah, fih/zharaf)
//   merah   = harf (semua jenis)
//   ungu    = tabi' — na'at, 'athaf, taukid, badal
//   abu-abu = fi'il (semua jenis)
//   kuning  = hal, tamyiz, mustatsna, munada
//   coklat  = mudhaf ilaih

export const IRAB_COLORS = {
  hijau: {
    label: 'Hijau',
    border: 'border-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-900/30',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-800/50 dark:text-emerald-200',
    chip: 'bg-emerald-200/70 text-emerald-900 dark:bg-emerald-700/50 dark:text-emerald-100',
    dot: 'bg-emerald-500',
    hex: '#10b981',
  },
  biru: {
    label: 'Biru',
    border: 'border-sky-500',
    bg: 'bg-sky-50 dark:bg-sky-900/30',
    badge: 'bg-sky-100 text-sky-800 dark:bg-sky-800/50 dark:text-sky-200',
    chip: 'bg-sky-200/70 text-sky-900 dark:bg-sky-700/50 dark:text-sky-100',
    dot: 'bg-sky-500',
    hex: '#0ea5e9',
  },
  oranye: {
    label: 'Oranye',
    border: 'border-orange-500',
    bg: 'bg-orange-50 dark:bg-orange-900/30',
    badge: 'bg-orange-100 text-orange-800 dark:bg-orange-800/50 dark:text-orange-200',
    chip: 'bg-orange-200/70 text-orange-900 dark:bg-orange-700/50 dark:text-orange-100',
    dot: 'bg-orange-500',
    hex: '#f97316',
  },
  merah: {
    label: 'Merah',
    border: 'border-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-900/30',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-800/50 dark:text-rose-200',
    chip: 'bg-rose-200/70 text-rose-900 dark:bg-rose-700/50 dark:text-rose-100',
    dot: 'bg-rose-500',
    hex: '#f43f5e',
  },
  ungu: {
    label: 'Ungu',
    border: 'border-violet-500',
    bg: 'bg-violet-50 dark:bg-violet-900/30',
    badge: 'bg-violet-100 text-violet-800 dark:bg-violet-800/50 dark:text-violet-200',
    chip: 'bg-violet-200/70 text-violet-900 dark:bg-violet-700/50 dark:text-violet-100',
    dot: 'bg-violet-500',
    hex: '#8b5cf6',
  },
  'abu-abu': {
    label: 'Abu-abu',
    border: 'border-slate-400',
    bg: 'bg-slate-100 dark:bg-slate-700/40',
    badge: 'bg-slate-200 text-slate-800 dark:bg-slate-600/50 dark:text-slate-200',
    chip: 'bg-slate-300/70 text-slate-900 dark:bg-slate-600/50 dark:text-slate-100',
    dot: 'bg-slate-400',
    hex: '#94a3b8',
  },
  kuning: {
    label: 'Kuning',
    border: 'border-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-900/30',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-800/50 dark:text-amber-200',
    chip: 'bg-amber-200/70 text-amber-900 dark:bg-amber-700/50 dark:text-amber-100',
    dot: 'bg-amber-400',
    hex: '#fbbf24',
  },
  coklat: {
    label: 'Coklat',
    border: 'border-amber-800',
    bg: 'bg-amber-100/60 dark:bg-amber-950/40',
    badge: 'bg-amber-200/80 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200',
    chip: 'bg-amber-300/60 text-amber-950 dark:bg-amber-900/60 dark:text-amber-200',
    dot: 'bg-amber-800',
    hex: '#92400e',
  },
}

// Fallback aman bila Gemini mengembalikan kategori tak dikenal.
export const DEFAULT_COLOR = IRAB_COLORS.kuning

export function getColor(kategori) {
  if (!kategori) return DEFAULT_COLOR
  const key = String(kategori).trim().toLowerCase()
  return IRAB_COLORS[key] || DEFAULT_COLOR
}

// Legenda untuk ditampilkan ke pengguna.
export const COLOR_LEGEND = [
  { key: 'hijau', desc: "Mubtada', Isim Kāna, Isim Inna" },
  { key: 'biru', desc: "Khabar, Fā'il, Nāib Fā'il" },
  { key: 'oranye', desc: "Maf'ūl (bih, muthlaq, liajlih, ma'ah, fīh)" },
  { key: 'merah', desc: 'Harf (semua jenis)' },
  { key: 'ungu', desc: "Tābi' — Na'at, 'Athaf, Taukīd, Badal" },
  { key: 'abu-abu', desc: "Fi'il (semua jenis)" },
  { key: 'kuning', desc: 'Hāl, Tamyīz, Mustatsnā, Munādā' },
  { key: 'coklat', desc: 'Mudhāf Ilaih' },
]
