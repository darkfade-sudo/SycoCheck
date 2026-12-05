import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="card" style={{ textAlign: 'center', marginTop: '5rem' }}>
      <h2>Page Not Found</h2>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none' }}>
        Go Home
      </Link>
    </div>
  )
}
