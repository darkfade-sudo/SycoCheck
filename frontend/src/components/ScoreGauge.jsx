import React from 'react'

export default function ScoreGauge({ score, label_key, label }) {
  const chipClass = `chip chip-${label_key || 'Warm'}`
  return (
    <div className="gauge">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{score} / 100</span>
        <span className={chipClass}>{label}</span>
      </div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, score))}%` }} />
      </div>
    </div>
  )
}
