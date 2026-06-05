import { useState, useEffect, useCallback, useMemo } from 'react'
import Navbar from './components/Navbar'
import ArabicInput from './components/ArabicInput'
import ColoredSentence, { wordCardId } from './components/ColoredSentence'
import IrabCard from './components/IrabCard'
import QuizCard from './components/QuizCard'
import SentenceBlock from './components/SentenceBlock'
import StructurePanel from './components/StructurePanel'
import TextSummary from './components/TextSummary'
import Statistics from './components/Statistics'
import AcademicSummary from './components/AcademicSummary'
import HistoryPanel from './components/HistoryPanel'
import ExportButtons from './components/ExportButtons'
import LoadingSkeleton from './components/LoadingSkeleton'
import ErrorBanner from './components/ErrorBanner'
import ColorLegend from './components/ColorLegend'
import PrintView from './components/PrintView'
import UsagePanel from './components/UsagePanel'
import IrabTree from './components/IrabTree'
import { useIrab } from './hooks/useIrab'
import { useDarkMode } from './hooks/useDarkMode'
import { useHistory } from './hooks/useHistory'
import { useUsage } from './hooks/useUsage'
import { useTashkil } from './hooks/useTashkil'
import { detectMode } from './utils/validation'

export default function App() {
  const [sentence, setSentence] = useState('')
  const [konteks, setKonteks] = useState('')
  const [modeChoice, setModeChoice] = useState('auto') // auto | tunggal | paragraf
  const [quizMode, setQuizMode] = useState(false)
  const [scores, setScores] = useState({})
  const [loadedData, setLoadedData] = useState(null)

  const { dark, toggle: toggleDark } = useDarkMode()
  const { data, loading, error, isRateLimit, rateLimitInfo, willAutoRetry, analyzeIrab, retry, reset } =
    useIrab()
  const history = useHistory()
  const usage = useUsage()
  const { addHarakat, loading: harakatLoading } = useTashkil()

  async function handleAddHarakat(text) {
    const hasil = await addHarakat(text)
    if (hasil) setSentence(hasil)
  }

  const autoMode = useMemo(() => detectMode(sentence), [sentence])

  useEffect(() => {
    if (data) {
      history.add(data)
      usage.record(data._usage) // catat token yang terpakai
      setLoadedData(null) // hasil API baru menang atas data riwayat
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  useEffect(() => {
    if (rateLimitInfo) usage.recordRateLimit(rateLimitInfo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rateLimitInfo])

  useEffect(() => {
    setScores({})
  }, [data])

  const handleSubmit = useCallback(
    (text) => {
      const mode = modeChoice === 'auto' ? detectMode(text) : modeChoice
      setQuizMode(false)
      analyzeIrab({ kalimat: text, mode, konteks })
    },
    [analyzeIrab, modeChoice, konteks],
  )

  const handleScored = useCallback((index, correct) => {
    setScores((prev) => ({ ...prev, [index]: correct }))
  }, [])

  function loadFromHistory(item) {
    setSentence(item.kalimat)
    reset()
    setQuizMode(false)
    setLoadedData(item.data)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const result = data || loadedData
  const isParagraf = result?.mode === 'paragraf'
  const canQuiz = !!result && !isParagraf

  // Skor quiz (mode tunggal saja)
  const allWords = isParagraf ? 0 : result?.irab?.length || 0
  const totalScored = Object.keys(scores).length
  const totalCorrect = Object.values(scores).filter(Boolean).length

  function downloadPDF() {
    window.print()
  }

  return (
    <div className="min-h-screen">
      <div className="print:hidden">
        <Navbar
          dark={dark}
          onToggleDark={toggleDark}
          quizMode={quizMode}
          onToggleQuiz={() => setQuizMode((q) => !q)}
          hasResult={canQuiz}
        />

        <main className="mx-auto max-w-6xl px-4 py-6">
          {/* Hero / input */}
          <section className="mb-4">
            <div className="mb-4 text-center">
              <h2 className="font-amiri text-3xl text-teal-dark dark:text-cream sm:text-4xl">
                إِعْرَابُ الْجُمَلِ الْعَرَبِيَّةِ
              </h2>
              <p className="mt-1 text-sm text-teal/60 dark:text-cream/50">
                I'rab otomatis setiap kata — bilingual Arab &amp; Indonesia, metodologi Fuad Nikma.
              </p>
            </div>
            <ArabicInput
              value={sentence}
              onChange={setSentence}
              onSubmit={handleSubmit}
              loading={loading}
              konteks={konteks}
              onKonteksChange={setKonteks}
              mode={modeChoice}
              onModeChange={setModeChoice}
              autoMode={autoMode}
              onAddHarakat={handleAddHarakat}
              harakatLoading={harakatLoading}
            />
          </section>

          <div className="mb-6">
            <UsagePanel usage={usage} />
          </div>

          {error && (
            <div className="mb-6">
              <ErrorBanner
                message={error}
                isRateLimit={isRateLimit}
                seconds={rateLimitInfo?.retryAfter}
                willAutoRetry={willAutoRetry}
                onRetry={retry}
              />
            </div>
          )}

          {loading && (
            <div className="mb-6">
              <LoadingSkeleton />
            </div>
          )}

          {/* HASIL */}
          {result && !loading && (
            <div className="space-y-6">
              {result._fromCache && (
                <div className="rounded-lg border border-emerald-300/50 bg-emerald-50/70 dark:border-emerald-700/40 dark:bg-emerald-900/20 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                  ⚡ Diambil dari simpanan (cache) — tidak memakai kuota API.
                </div>
              )}

              {/* Toolbar atas */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <ColorLegend />
                <div className="flex flex-wrap items-center gap-2">
                  <ExportButtons data={result} />
                  <button
                    type="button"
                    onClick={downloadPDF}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-2 text-sm font-semibold text-teal-dark transition hover:bg-gold-light"
                  >
                    ⬇️ Download PDF
                  </button>
                </div>
              </div>

              {isParagraf ? (
                /* ───── MODE PARAGRAF ───── */
                <div className="space-y-6">
                  {result.kalimat.map((s, si) => (
                    <section
                      key={si}
                      className="rounded-2xl border border-gold/20 bg-white/40 dark:bg-darkcard/40 p-4"
                    >
                      <div className="mb-3 flex items-center gap-2">
                        <span className="rounded-lg bg-teal px-2.5 py-1 text-sm font-bold text-cream">
                          Kalimat {si + 1}
                        </span>
                        <span className="text-xs capitalize text-teal/60 dark:text-cream/50">
                          {s.jenis_jumlah}
                        </span>
                        {s.hubungan && (
                          <span className="text-xs italic text-gold-dark dark:text-gold-light">
                            · {s.hubungan}
                          </span>
                        )}
                      </div>
                      <SentenceBlock sentence={s} sentenceIndex={si} />
                      {s.penjelasan_struktur_id && (
                        <p className="mt-3 rounded-lg bg-teal/5 dark:bg-white/5 p-3 text-sm text-teal-dark/80 dark:text-cream/70">
                          <strong className="text-teal-dark dark:text-gold-light">Susunan:</strong>{' '}
                          {s.penjelasan_struktur_id}
                        </p>
                      )}
                      {s.pohon && (
                        <div className="mt-3">
                          <IrabTree pohon={s.pohon} title={`🌳 Pohon I'rab — Kalimat ${si + 1}`} />
                        </div>
                      )}
                    </section>
                  ))}

                  <div className="grid gap-6 lg:grid-cols-2">
                    <TextSummary ringkasan={result.ringkasan_teks} />
                    <Statistics stats={result.statistik} />
                  </div>
                  <AcademicSummary
                    text={result.ringkasan_teks?.catatan_akademik}
                    title="Ringkasan Akademik Teks"
                  />
                  <div className="mx-auto max-w-md">
                    <HistoryPanel
                      items={history.items}
                      onLoad={loadFromHistory}
                      onToggleFavorite={history.toggleFavorite}
                      onRemove={history.removeOne}
                      onClear={history.clearAll}
                    />
                  </div>
                </div>
              ) : (
                /* ───── MODE TUNGGAL ───── */
                <div className="space-y-6">
                  <ColoredSentence data={result} sentenceIndex={0} />

                  {quizMode && (
                    <div className="rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm font-medium text-teal-dark dark:text-gold-light">
                      🎯 Skor: {totalCorrect} / {allWords} benar
                      {totalScored < allWords && (
                        <span className="text-teal/50"> · {allWords - totalScored} belum dijawab</span>
                      )}
                    </div>
                  )}

                  {/* Kartu i'rab — urutan dari kanan ke kiri (RTL), tampil rapi & berurutan di atas */}
                  <div dir="rtl" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {result.irab.map((w, i) =>
                      quizMode ? (
                        <QuizCard
                          key={i}
                          word={w}
                          index={i}
                          id={wordCardId(0, i)}
                          onScored={handleScored}
                        />
                      ) : (
                        <IrabCard key={i} word={w} index={i} id={wordCardId(0, i)} />
                      ),
                    )}
                  </div>

                  {/* Panel pelengkap di bagian bawah */}
                  {result.pohon && <IrabTree pohon={result.pohon} />}
                  <StructurePanel data={result} />
                  {result.catatan_penting_id && (
                    <section className="rounded-2xl border border-amber-300/50 bg-amber-50/70 dark:border-amber-700/40 dark:bg-amber-900/20 p-4">
                      <h3 className="mb-1 flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-200">
                        🔍 Catatan Penting
                      </h3>
                      <p className="text-sm text-amber-900/90 dark:text-amber-100/80">
                        {result.catatan_penting_id}
                      </p>
                    </section>
                  )}
                  <AcademicSummary text={result.ringkasan_akademik} />
                  <HistoryPanel
                    items={history.items}
                    onLoad={loadFromHistory}
                    onToggleFavorite={history.toggleFavorite}
                    onRemove={history.removeOne}
                    onClear={history.clearAll}
                  />
                </div>
              )}
            </div>
          )}

          {/* Kosong */}
          {!result && !loading && !error && (
            <div className="mx-auto max-w-md">
              <HistoryPanel
                items={history.items}
                onLoad={loadFromHistory}
                onToggleFavorite={history.toggleFavorite}
                onRemove={history.removeOne}
                onClear={history.clearAll}
              />
            </div>
          )}
        </main>

        <footer className="border-t border-gold/20 py-6 text-center text-xs text-teal/50 dark:text-cream/40">
          تَعْرِيب · I'rab Otomatis — berdasarkan "Mulakhkhash Qawa'id Al-Lughah Al-'Arabiyyah" karya Fuad Nikma
        </footer>
      </div>

      {/* Tampilan cetak (PDF) */}
      <PrintView result={result} konteks={konteks} />
    </div>
  )
}
