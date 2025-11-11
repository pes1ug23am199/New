import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function UnifiedInbox () {
  const { token } = useContext(AuthContext)
  const [messages, setMessages] = useState([])
  const [commentsMap, setCommentsMap] = useState({}) // postId -> comments | 'loading'
  const [openMap, setOpenMap] = useState({}) // postId -> bool
  useEffect(() => {
    async function load () {
      const res = await api.get('/engagement/inbox', { headers: { Authorization: `Bearer ${token}` } })
      setMessages(res.data.messages)
    }
    if (token) load()
  }, [token])

  async function toggleComments (postId) {
    setOpenMap(m => ({ ...m, [postId]: !m[postId] }))
    if (!commentsMap[postId]) {
      setCommentsMap(m => ({ ...m, [postId]: 'loading' }))
      const res = await api.get(`/posts/${postId}/comments`, { headers: { Authorization: `Bearer ${token}` } })
      setCommentsMap(m => ({ ...m, [postId]: res.data.comments || [] }))
    }
  }

  return (
    <div className="card">
      <h2>Unified Inbox</h2>
      {messages.map(m => (
        <div key={m._id} className="card" style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 12, alignItems: 'start' }}>
          <div>
            <span className="badge" style={{ background: m.type === 'post' ? '#0ea5e9' : '#10b981', color: 'white', padding: '2px 6px', borderRadius: 4 }}>{m.type?.toUpperCase() || 'MSG'}</span>
            <div style={{ marginTop: 6, fontSize: 12, color: '#555' }}>[{m.provider}] {new Date(m.createdAt).toLocaleString()}</div>
          </div>
          <div>
            <div style={{ fontWeight: 500 }}>{m.text}</div>
            {m.mediaUrl && <img crossOrigin="anonymous" src={`${api.defaults.baseURL.replace(/\/api$/, '')}${m.mediaUrl}`} alt="media" style={{ maxWidth: '100%', marginTop: 6, borderRadius: 6 }} />}
            {m.type === 'post' && (
              <div style={{ marginTop: 8 }}>
                <button type="button" className="btn secondary sm" onClick={() => toggleComments(m.threadId)}>
                  {openMap[m.threadId] ? 'Hide Comments' : 'Show Comments'}
                </button>
                {openMap[m.threadId] && (
                  <div className="card" style={{ marginTop: 8 }}>
                    <h3 style={{ marginTop: 0 }}>Comments</h3>
                    {commentsMap[m.threadId] === 'loading' && <div>Loading...</div>}
                    {Array.isArray(commentsMap[m.threadId]) && commentsMap[m.threadId].map(c => (
                      <div key={c._id} className="card">
                        <div style={{ fontSize: 12, color: '#555' }}>[{c.provider}] {new Date(c.createdAt).toLocaleString()}</div>
                        <div>{c.text}</div>
                      </div>
                    ))}
                    {Array.isArray(commentsMap[m.threadId]) && !commentsMap[m.threadId].length && <div>No comments yet.</div>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
      {!messages.length && <div>Inbox empty.</div>}
    </div>
  )
}
