import { COLOR_LEGEND, IRAB_COLORS } from '../constants/irabColors'

export default function ColorLegend() {
  return (
    <details className="rounded-xl border border-gold/20 bg-white/50 dark:bg-darkcard/50 p-3 text-sm">
      <summary className="cursor-pointer font-medium text-teal-dark dark:text-cream/80">
        🎨 Legenda warna kategori i'rab
      </summary>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {COLOR_LEGEND.map(({ key, desc }) => (
          <li key={key} className="flex items-center gap-2">
            <span className={`inline-block h-3 w-3 flex-shrink-0 rounded-full ${IRAB_COLORS[key].dot}`} />
            <span className="text-teal/80 dark:text-cream/70">{desc}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
