// Skeleton shimmer saat menunggu respons API.
export default function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      {/* Kalimat */}
      <div className="rounded-2xl border border-gold/20 bg-white/60 dark:bg-darkcard/60 p-5">
        <div className="flex flex-wrap justify-center gap-2">
          {[60, 90, 70, 110, 80].map((w, i) => (
            <div key={i} className="h-10 rounded-lg shimmer-bg animate-shimmer" style={{ width: w }} />
          ))}
        </div>
      </div>

      {/* Grid kartu */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border-l-[6px] border-gold/20 bg-white/60 dark:bg-darkcard/60 p-4"
          >
            <div className="mb-3 flex justify-between">
              <div className="h-5 w-16 rounded shimmer-bg animate-shimmer" />
              <div className="h-8 w-24 rounded shimmer-bg animate-shimmer" />
            </div>
            <div className="mb-2 h-12 rounded shimmer-bg animate-shimmer" />
            <div className="h-10 rounded shimmer-bg animate-shimmer" />
          </div>
        ))}
      </div>
    </div>
  )
}
