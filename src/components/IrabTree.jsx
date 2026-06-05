// Diagram pohon i'rab (struktur sintaksis kalimat). Data: { label, kata, anak: [] }.
function TreeNode({ node }) {
  if (!node) return null
  const children = Array.isArray(node.anak) ? node.anak.filter(Boolean) : []
  return (
    <li>
      <div className="tree-node">
        <div className="tree-label">{node.label}</div>
        {node.kata && (
          <div dir="rtl" className="tree-kata">
            {node.kata}
          </div>
        )}
      </div>
      {children.length > 0 && (
        <ul>
          {children.map((c, i) => (
            <TreeNode key={i} node={c} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function IrabTree({ pohon, title = '🌳 Pohon I\'rab' }) {
  if (!pohon) return null
  return (
    <section className="rounded-2xl border border-gold/30 bg-white/70 dark:bg-darkcard/70 p-4 shadow-sm">
      <h3 className="mb-3 font-semibold text-teal-dark dark:text-cream">{title}</h3>
      <div className="overflow-x-auto pb-2">
        <div className="irab-tree mx-auto inline-block min-w-full">
          <ul>
            <TreeNode node={pohon} />
          </ul>
        </div>
      </div>
    </section>
  )
}
