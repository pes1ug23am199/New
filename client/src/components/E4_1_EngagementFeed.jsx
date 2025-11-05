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
      {m && <div>Likes: {m.likes} | Comments: {m.comments} | Shares: {m.shares}</div>}
    </div>
  )
}
