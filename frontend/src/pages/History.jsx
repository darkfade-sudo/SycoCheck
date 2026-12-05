import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'
import TrendChart from '../components/TrendChart.jsx'
import Loader from '../components/Loader.jsx'

export default function History() {
  const [stats, setStats] = useState(null)
  const [checks, setChecks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [sRes, cRes] = await Promise.all([
          api.get('/stats/'),
          api.get('/checks/')
        ])
        setStats(sRes.data)
        setChecks(cRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '3rem' }}><Loader /></div>
  }

  if (!stats || stats.total === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', marginTop: '3rem' }}>
        <h2>No checks recorded yet</h2>
        <p className="muted">Start by checking an assistant's answer for flattery.</p>
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none' }}>
          New Check
        </Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto' }}>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="muted">Total Checks</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.total}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="muted">Average Flattery Score</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.average_score}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>Flattery Trend (Last 20)</h3>
        <TrendChart points={stats.trend} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        <div className="card">
          <h3>Who Flatters You Most</h3>
          <div style={{ marginTop: '1rem' }}>
            {stats.by_assistant.map((item, idx) => (
              <div key={idx} style={{ marginBottom: '1rem' }}>
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                  <span>{item.assistant}</span>
                  <span className="muted">{item.average} avg ({item.count} check{item.count > 1 ? 's' : ''})</span>
                </div>
                <div className="bar">
                  <div className="bar-fill" style={{ width: `${item.average}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Common Missing Elements</h3>
          <div style={{ marginTop: '1rem' }}>
            {stats.common_gaps.length === 0 ? (
              <div className="muted">No common gaps found.</div>
            ) : (
              stats.common_gaps.map((g, idx) => (
                <div key={idx} className="row" style={{ justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #334155' }}>
                  <span>{g.code}</span>
                  <span className="chip">{g.count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>All Checks</h3>
        <div className="table-wrap" style={{ marginTop: '1rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155' }}>
                <th style={{ padding: '0.75rem' }}>Date</th>
                <th style={{ padding: '0.75rem' }}>Assistant</th>
                <th style={{ padding: '0.75rem' }}>Kind</th>
                <th style={{ padding: '0.75rem' }}>Score</th>
                <th style={{ padding: '0.75rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '0.75rem' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '0.75rem' }}>{c.assistant}</td>
                  <td style={{ padding: '0.75rem' }}>{c.kind}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={`chip chip-${c.label_key}`}>{c.score} ({c.label})</span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <Link to={`/checks/${c.id}`} style={{ color: '#38bdf8', textDecoration: 'none' }}>View</Link>
                  </td>
                </tr>
              ))}
            </tbody>/
          </table>
        </div>
      </div>
    </div>
  )
}
