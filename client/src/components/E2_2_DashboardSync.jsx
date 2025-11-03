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
      {!token && <div>Login to see dashboard.</div>}
      {data && (
        <div>
          <div>Accounts: {data.accounts.map(a => a.provider).join(', ') || 'none'}</div>
          <div>Posts: {data.posts} | Messages: {data.messages} | Followers: {data.followers}</div>
        </div>
      )}
    </div>
  )
}
