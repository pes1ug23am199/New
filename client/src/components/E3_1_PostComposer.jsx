import React, { useContext, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function PostComposer () {
  const { token } = useContext(AuthContext)
  const [content, setContent] = useState('')
  const [scheduledFor, setScheduledFor] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  return (
    <div className="card">
      <h2>Write & Schedule Posts</h2>
      <textarea className="input" rows="3" placeholder="What's new?" value={content} onChange={e => setContent(e.target.value)} />
      <input className="input" type="datetime-local" value={scheduledFor} onChange={e => setScheduledFor(e.target.value)} />
      <div className="actions">
        <button className="btn" disabled={!token || !content || loading} onClick={async () => {
          try {
            setLoading(true)
            const res = await api.post('/posts', { content, scheduledFor }, { headers: { Authorization: `Bearer ${token}` } })
            setMsg('Scheduled with id ' + res.data.post._id)
            setContent('')
          } catch (e) { setMsg('Failed to schedule') } finally { setLoading(false) }
        }}>Schedule</button>
      </div>
      <div>{msg}</div>
    </div>
  )
}
