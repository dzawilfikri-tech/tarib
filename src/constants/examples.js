// 10 kalimat uji terurut (mudah → sulit) dari tabel master prompt.
export const EXAMPLE_SENTENCES = [
  { text: 'الْكِتَابُ مُفِيدٌ', pola: 'Jumlah ismiyah dasar' },
  { text: 'نَجَحَ الطَّالِبُ', pola: "Jumlah fi'liyah dasar" },
  { text: 'ذَهَبَ الطَّالِبُ إِلَى الْمَدْرَسَةِ', pola: 'Harf jarr + mudhaf ilaih' },
  { text: 'إِنَّ الْعِلْمَ نُورٌ', pola: 'Inna + isim + khabar' },
  { text: 'كَانَ الطَّقْسُ جَمِيلًا', pola: 'Kana + isim + khabar' },
  { text: 'قَرَأَ الطَّالِبُ الْكِتَابَ الْمُفِيدَ', pola: "Maf'ul bih + na'at" },
  { text: 'هَذَا الطَّالِبُ نَاجِحٌ', pola: 'Isim isyarah + badal' },
  { text: 'جَاءَ الَّذِي كَتَبَ الرِّسَالَةَ', pola: 'Isim maushul + shilah' },
  { text: 'جَاءَ الطُّلَّابُ إِلَّا طَالِبًا وَاحِدًا', pola: 'Istitsna' },
  { text: 'يَا أَيُّهَا النَّاسُ اتَّقُوا رَبَّكُمْ', pola: "Nida' + fi'il amr + maf'ul" },
]
