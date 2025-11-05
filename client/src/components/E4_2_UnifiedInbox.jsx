import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function UnifiedInbox () {
  const { token } = useContext(AuthContext)
  const [messages, setMessages] = useState([])
  useEffect(() => {
    async function load () {
      const res = await api.get('/engagement/inbox', { headers: { Authorization: `Bearer ${token}` } })
      setMessages(res.data.messages)
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Unified Inbox</h2>
      {messages.map(m => (
        <div key={m._id} className="card">[{m.provider}] {m.text}</div>
      ))}
      {!messages.length && <div>Inbox empty.</div>}
    </div>
  )
}
