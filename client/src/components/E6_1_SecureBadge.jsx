import React from 'react'

export default function SecureBadge () {
  const secure = window.location.protocol === 'https:'
  return (
    <div className="card">
      <span className="badge">E6.1 Secure Connection: {secure ? 'HTTPS' : 'HTTP (dev)'}</span>
    </div>
  )
}
