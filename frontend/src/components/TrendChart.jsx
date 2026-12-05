import React from 'react'

export default function TrendChart({ points }) {
  if (!points || points.length === 0) {
    return <div className="muted">No trend data available</div>
  }

  const width = 600
  const height = 150
  const padding = 20

  const maxScore = 100
  const minScore = 0

  const getX = (index) => {
    if (points.length === 1) return width / 2
    return padding + (index / (points.length - 1)) * (width - 2 * padding)
  }

  const getY = (val) => {
    const ratio = (val - minScore) / (maxScore - minScore)
    return height - padding - ratio * (height - 2 * padding)
  }

  let pathData = ''
  for (let i = 0; i < points.length; i++) {
    const x = getX(i)
    const y = getY(points[i].score)
    pathData += `${i === 0 ? 'M' : 'L'} ${x} ${y} `
  }

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="150">
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#334155" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#334155" strokeWidth="1" />
        <path d={pathData} fill="none" stroke="#38bdf8" strokeWidth="2" />
        {points.map((p, idx) => (
          <circle key={p.id || idx} cx={getX(idx)} cy={getY(p.score)} r="4" fill="#38bdf8" />
        ))}
      </svg>
    </div>
  )
}
