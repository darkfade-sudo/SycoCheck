import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api.js'
import Loader from '../components/Loader.jsx'

export default function Check() {
  const [assistant, setAssistant] = useState('')
  const [topic, setTopic] = useState('')
  const [kind, setKind] = useState('plan')
  const [user_message, setUserMessage] = useState('')
  const [ai_answer, setAiAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const resp = await api.post('/checks/', {
        assistant,
        topic,
        kind,
        user_message,
        ai_answer
      })
      navigate(`/checks/${resp.data.id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit check')
      setLoading(false)
    }
  }

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <h2>Check AI Flattery</h2>
      <div className="note" style={{ marginBottom: '1.5rem' }}>
        SycoCheck is a pattern checker. It runs locally and cannot judge whether an answer is true.
      </div>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Which assistant?</label>
          <input
            type="text"
            placeholder="e.g. ChatGPT, Claude, Assistant A"
            value={assistant}
            onChange={(e) => setAssistant(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Topic (optional)</label>
          <input
            type="text"
            placeholder="e.g. Career switch, Architecture"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Kind of prompt</label>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="plan">Plan / Proposal</option>
            <option value="work">Work / Code / Writing</option>
            <option value="opinion">Opinion / Question</option>
            <option value="advice">Advice / Life decision</option>
          </select>
        </div>
        <div className="field">
          <label>What you asked (User Message)</label>
          <textarea
            rows="4"
            placeholder="Paste your prompt here..."
            value={user_message}
            onChange={(e) => setUserMessage(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>What it answered (AI Answer)</label>
          <textarea
            rows="6"
            placeholder="Paste the assistant's response here..."
            value={ai_answer}
            onChange={(e) => setAiAnswer(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <Loader /> : 'Analyze Flattery'}
        </button>
      </form>
    </div>
  )
}
