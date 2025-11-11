import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function Analytics () {
  const { token } = useContext(AuthContext)
  const [m, setM] = useState(null)
  useEffect(() => {
    async function load () {
      const res = await api.get('/reports/analytics', { headers: { Authorization: `Bearer ${token}` } })
      setM(res.data)
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Analytics</h2>
      {!m && <div>Loading...</div>}
      {m && (
        <div className="grid cols-3" style={{ gap: 12 }}>
          {Object.entries(m.providers || {}).map(([p, v]) => (
            <div key={p} className="card" style={{ borderTop: `4px solid ${p === 'facebook' ? '#1877f2' : p === 'instagram' ? '#e1306c' : '#000'}` }}>
              <h3 style={{ marginTop: 0, textTransform: 'capitalize' }}>{p}</h3>
              <div className="metrics">
                <div><strong>Published Posts:</strong> {v.postsPublished}</div>
                <div><strong>Comments:</strong> {v.comments}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
