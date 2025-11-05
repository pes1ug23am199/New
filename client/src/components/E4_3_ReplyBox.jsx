import React, { useContext, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function ReplyBox () {
  const { token } = useContext(AuthContext)
  const [provider, setProvider] = useState('facebook')
  const [threadId, setThreadId] = useState('demo')
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  return (
    <div className="card">
      <h2>Reply</h2>
      <div className="grid cols-2">
        <select className="input" value={provider} onChange={e => setProvider(e.target.value)}>
          <option value="facebook">Facebook</option>
          <option value="instagram">Instagram</option>
          <option value="x">X</option>
        </select>
        <input className="input" value={threadId} onChange={e => setThreadId(e.target.value)} />
      </div>
      <textarea className="input" rows="3" placeholder="Reply..." value={text} onChange={e => setText(e.target.value)} />
      <div className="actions">
        <button className="btn" disabled={!token || !text || loading} onClick={async () => {
          try {
            setLoading(true)
            const res = await api.post('/engagement/reply', { provider, threadId, text }, { headers: { Authorization: `Bearer ${token}` } })
            setMsg(res.data.ok ? 'Sent!' : 'Error')
            if (res.data.ok) setText('')
          } catch (e) { setMsg('Failed to send') } finally { setLoading(false) }
        }}>Send</button>
      </div>
      <div>{msg}</div>
    </div>
  )
}
