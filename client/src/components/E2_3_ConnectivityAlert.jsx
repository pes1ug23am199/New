import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function ConnectivityAlert () {
  const { token } = useContext(AuthContext)
  const [status, setStatus] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => {
    async function load () {
      try {
        const res = await api.get('/accounts/status', { headers: { Authorization: `Bearer ${token}` } })
        setStatus(res.data.status)
        setErr('')
      } catch (e) { setErr('Failed to load connectivity status') }
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Connectivity</h2>
      {err && <div className="error">{err}</div>}
      {status.map(s => (
        <div key={s.provider} className="card">{s.provider}: {s.connected ? 'Connected' : 'Disconnected'}</div>
      ))}
      {!status.length && <div>No accounts linked.</div>}
    </div>
  )
}
