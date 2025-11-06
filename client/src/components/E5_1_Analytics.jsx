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
      {m && <pre>{JSON.stringify(m, null, 2)}</pre>}
    </div>
  )
}
