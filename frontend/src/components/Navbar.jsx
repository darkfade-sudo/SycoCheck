import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="row" style={{ justifyContent: 'space-between', padding: '1rem 2rem', background: '#1e293b', borderBottom: '1px solid #334155' }}>
      <div style={{ fontWeight: 'bold', fontSize: '1.2rem', background: 'linear-gradient(90deg, #e2e8f0, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        SycoCheck
      </div>
      <div className="row" style={{ gap: '1.5rem' }}>
        <Link to="/" style={{ color: '#38bdf8', textDecoration: 'none' }}>New Check</Link>
        <Link to="/history" style={{ color: '#38bdf8', textDecoration: 'none' }}>History & Stats</Link>
      </div>
    </nav>
  )
}
