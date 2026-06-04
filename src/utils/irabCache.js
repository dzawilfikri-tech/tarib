// Cache hasil i'rab di localStorage — kalimat yang sama tidak memanggil API lagi (hemat kuota).
const KEY = 'tarib-cache'
const MAX = 60

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

function save(map) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map))
  } catch {
    // storage penuh — abaikan
  }
}

function keyOf(kalimat, mode, konteks) {
  return `${mode}|${(konteks || '').trim()}|${(kalimat || '').trim()}`
}

export function getCached(kalimat, mode, konteks) {
  const map = load()
  return map[keyOf(kalimat, mode, konteks)]?.data || null
}

export function setCached(kalimat, mode, konteks, data) {
  const map = load()
  map[keyOf(kalimat, mode, konteks)] = { data, at: Date.now() }
  // Buang entri terlama bila melebihi kapasitas (LRU sederhana berdasarkan waktu simpan).
  const keys = Object.keys(map)
  if (keys.length > MAX) {
    keys.sort((a, b) => map[a].at - map[b].at)
    for (let i = 0; i < keys.length - MAX; i++) delete map[keys[i]]
  }
  save(map)
}

export function clearCache() {
  save({})
}
