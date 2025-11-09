import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function SecurityLogViewer () {
  const { token } = useContext(AuthContext)
  const [logs, setLogs] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    async function load () {
      try {
        const res = await api.get('/security/logs', { headers: { Authorization: `Bearer ${token}` } })
        setLogs(res.data.logs)
      } catch (e) {
        setError('Admin only or not logged in')
      }
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Security Logs (admin only)</h2>
      {error && <div>{error}</div>}
      {logs.map(l => (
        <div key={l._id} className="card">{new Date(l.at).toLocaleString()} — {l.action}</div>
      ))}
    </div>
  )
}
