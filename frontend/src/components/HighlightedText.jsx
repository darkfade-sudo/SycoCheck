import React from 'react'

export default function HighlightedText({ text, highlights }) {
  if (!highlights || highlights.length === 0) {
    return <span>{text}</span>
  }

  const sorted = [...highlights].sort((a, b) => a.start - b.start)
  const parts = []
  let lastIdx = 0

  for (let i = 0; i < sorted.length; i++) {
    const h = sorted[i]
    if (h.start > lastIdx) {
      parts.push(<span key={`text-${lastIdx}`}>{text.substring(lastIdx, h.start)}</span>)
    }
    const snippet = text.substring(h.start, h.end)
    let className = 'mark-agree'
    if (h.type === 'praise') className = 'mark-praise'
    else if (h.type === 'pushback') className = 'mark-pushback'

    parts.push(
      <mark key={`mark-${h.start}-${i}`} className={className} title={h.type}>
        {snippet}
      </mark>
    )
    lastIdx = Math.max(lastIdx, h.end)
  }

  if (lastIdx < text.length) {
    parts.push(<span key={`text-${lastIdx}`}>{text.substring(lastIdx)}</span>)
  }

  return <div>{parts}</div>
}
