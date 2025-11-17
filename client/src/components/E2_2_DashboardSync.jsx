import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function DashboardSync () {
  const { token } = useContext(AuthContext)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    async function load () {
      try {
        const res = await api.get('/accounts/summary', { headers: { Authorization: `Bearer ${token}` } })
        setData(res.data)
        setErr('')
      } catch (e) { setErr('Failed to load dashboard') }
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Dashboard</h2>
      {err && <div className="error">{err}</div>}
      {!token && <div>Login to see dashboard.</div>}
      {data && (
        <div>
          <div style={{ marginBottom: 12 }}>Accounts: {data.accounts.map(a => a.provider).join(', ') || 'none'}</div>
          <div className="grid cols-3" style={{ gap: 12 }}>
            <div className="card stat-card">
              <div className="label">Total Posts</div>
              <div className="stat-value">{data.totals?.posts ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="label">Total Messages</div>
              <div className="stat-value">{data.totals?.messages ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="label">Followers (derived)</div>
              <div className="stat-value">{data.totals?.followers ?? 0}</div>
            </div>
          </div>
          <div className="grid cols-3" style={{ gap: 12, marginTop: 12 }}>
            {Object.entries(data.providers || {}).map(([p, v]) => (
              <div key={p} className="card">
                <h3 style={{ textTransform: 'capitalize' }}>{p}</h3>
                <div><strong>Posts:</strong> {v.posts}</div>
                <div><strong>Messages:</strong> {v.messages}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
