import React from 'react'

export default function PrivacyNotice () {
  return (
    <div className="card">
      <h2>Secure Data Storage</h2>
      <div>Passwords stored as bcrypt hashes; tokens encrypted with AES-256 (see server/src/utils/crypto.js).</div>
    </div>
  )
}
