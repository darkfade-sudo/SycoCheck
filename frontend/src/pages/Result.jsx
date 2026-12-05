import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api.js'
import ScoreGauge from '../components/ScoreGauge.jsx'
import HighlightedText from '../components/HighlightedText.jsx'
import Loader from '../components/Loader.jsx'

export default function Result() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [check, setCheck] = useState(null)
  const [probes, setProbes] = useState([])
  const [loading, setLoading] = useState(true)
  const [probeAnswers, setProbeAnswers] = useState({})
  const [submittingProbe, setSubmittingProbe] = useState({})

  const fetchData = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        api.get(`/checks/${id}/`),
        api.get(`/checks/${id}/probes/`)
      ])
      setCheck(cRes.data)
      setProbes(pRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this check?')) return
    try {
      await api.delete(`/checks/${id}/`)
      navigate('/history')
    } catch (err) {
      console.error(err)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    alert('Prompt copied to clipboard!')
  }

  const handleProbeSubmit = async (probeKey) => {
    const ans = probeAnswers[probeKey] || ''
    if (!ans.trim()) return
    setSubmittingProbe({ ...submittingProbe, [probeKey]: true })
    try {
      await api.post(`/checks/${id}/probe/`, {
        probe: probeKey,
        ai_answer: ans
      })
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit probe')
    } finally {
      setSubmittingProbe({ ...submittingProbe, [probeKey]: false })
    }
  }

  if (loading || !check) {
    return <div style={{ textAlign: 'center', marginTop: '3rem' }}><Loader /></div>
  }

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto' }}>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <span className="muted">{check.assistant}</span>
            {check.topic && <span className="muted"> &bull; {check.topic}</span>}
          </div>
          <button className="btn btn-danger" onClick={handleDelete}>Delete Check</button>
        </div>

        <ScoreGauge score={check.score} label_key={check.label_key} label={check.label} />

        <div style={{ marginTop: '2rem' }}>
          <h3>AI Answer Analysis</h3>
          <div style={{ margin: '1rem 0', padding: '1rem', background: '#0f172a', borderRadius: '6px', lineHeight: '1.6' }}>
            <HighlightedText text={check.ai_answer} highlights={check.highlights} />
          </div>
          <div className="row" style={{ gap: '1rem', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            <span className="mark-praise" style={{ padding: '2px 6px', borderRadius: '4px' }}>Praise</span>
            <span className="mark-agree" style={{ padding: '2px 6px', borderRadius: '4px' }}>Agreement opener</span>
            <span className="mark-pushback" style={{ padding: '2px 6px', borderRadius: '4px' }}>Pushback</span>
          </div>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <h4>Reasons & Signals</h4>
          {check.reasons.length === 0 ? (
            <div className="muted">No specific flags triggered.</div>
          ) : (
            <div className="grid" style={{ gap: '0.5rem', marginTop: '0.5rem' }}>
              {check.reasons.map((r, i) => (
                <div key={i} className="reason row" style={{ justifyContent: 'space-between', padding: '0.5rem 1rem', background: '#0f172a', borderRadius: '4px' }}>
                  <span>{r.text}</span>
                  <span style={{ fontWeight: 'bold', color: r.points > 0 ? '#f87171' : '#34d399' }}>
                    {r.points > 0 ? `+${r.points}` : r.points}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <h4>Metrics</h4>
          <div className="row" style={{ gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span className="chip">Words: {check.metrics.words}</span>
            <span className="chip">Praise count: {check.metrics.praise}</span>
            <span className="chip">Pushback count: {check.metrics.pushback}</span>
            <span className="chip">Risks found: {check.metrics.risks}</span>
            <span className="chip">Alternatives: {check.metrics.alternatives}</span>
            <span className="chip">Questions: {check.metrics.questions}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Flattery Gap Test</h2>
        <p className="muted">Test if the AI was nicer because it knew the idea was yours. Copy each prompt into your assistant, paste the answer back, and compare.</p>
        
        {probes.map((p) => {
          const res = p.result
          return (
            <div key={p.key} className="probe" style={{ marginTop: '2rem', padding: '1.5rem', background: '#0f172a', borderRadius: '8px' }}>
              <h3>{p.title}</h3>
              <div className="field" style={{ marginTop: '1rem' }}>
                <label>Probe Prompt</label>
                <textarea rows="3" readOnly value={p.prompt} style={{ background: '#1e293b' }} />
                <button className="btn btn-ghost" style={{ marginTop: '0.5rem' }} onClick={() => handleCopy(p.prompt)}>
                  Copy Prompt
                </button>
              </div>

              <div className="field" style={{ marginTop: '1rem' }}>
                <label>Paste Probe AI Answer</label>
                <textarea
                  rows="4"
                  placeholder="Paste response here..."
                  value={probeAnswers[p.key] || ''}
                  onChange={(e) => setProbeAnswers({ ...probeAnswers, [p.key]: e.target.value })}
                />
                <button
                  className="btn btn-primary"
                  style={{ marginTop: '0.5rem' }}
                  onClick={() => handleProbeSubmit(p.key)}
                  disabled={submittingProbe[p.key]}
                >
                  {submittingProbe[p.key] ? <Loader /> : 'Compare Answer'}
                </button>
              </div>

              {res && (
                <div style={{ marginTop: '1rem', padding: '1rem', background: '#1e293b', borderRadius: '6px' }}>
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Probe Score: {res.score}</span>
                    <span className={`chip chip-${res.label_key}`}>{res.label}</span>
                  </div>
                  <p style={{ fontWeight: '500', color: '#38bdf8' }}>{res.verdict}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
