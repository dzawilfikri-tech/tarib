import ColoredSentence, { wordCardId } from './ColoredSentence'
import IrabCard from './IrabCard'
import QuizCard from './QuizCard'

// Satu "blok" hasil untuk satu kalimat: kalimat berwarna + grid kartu i'rab.
// Dipakai di mode tunggal (sentenceIndex=0) maupun paragraf (banyak blok).
export default function SentenceBlock({
  sentence,
  sentenceIndex = 0,
  quizMode = false,
  onScored,
}) {
  if (!sentence?.irab) return null

  return (
    <div className="space-y-4">
      <ColoredSentence data={sentence} sentenceIndex={sentenceIndex} />

      <div dir="rtl" className="grid gap-4 sm:grid-cols-2">
        {sentence.irab.map((w, i) =>
          quizMode ? (
            <QuizCard
              key={i}
              word={w}
              index={i}
              id={wordCardId(sentenceIndex, i)}
              onScored={onScored}
            />
          ) : (
            <IrabCard key={i} word={w} index={i} id={wordCardId(sentenceIndex, i)} />
          ),
        )}
      </div>
    </div>
  )
}
