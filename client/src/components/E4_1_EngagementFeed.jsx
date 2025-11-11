import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function EngagementFeed () {
  const { token } = useContext(AuthContext)
  const [m, setM] = useState(null)
  useEffect(() => {
    async function load () {
      const res = await api.get('/engagement/summary', { headers: { Authorization: `Bearer ${token}` } })
      setM(res.data)
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Engagement</h2>
      {!m && <div>Loading...</div>}
      {m && (
        <div className="grid cols-3" style={{ gap: 12 }}>
          {Object.entries(m.providers || {}).map(([p, v]) => (
            <div key={p} className="card">
              <h3 style={{ textTransform: 'capitalize' }}>{p}</h3>
              <div><strong>Published Posts:</strong> {v.postsPublished}</div>
              <div><strong>Comments:</strong> {v.comments}</div>
              <div><strong>Messages:</strong> {v.messages}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
