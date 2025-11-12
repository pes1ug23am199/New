import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function PostList () {
  const { token } = useContext(AuthContext)
  const [posts, setPosts] = useState([])
  const [commentsMap, setCommentsMap] = useState({}) // id -> comments array or 'loading'
  const [openMap, setOpenMap] = useState({}) // id -> bool
  useEffect(() => {
    async function load () {
      const res = await api.get('/posts', { headers: { Authorization: `Bearer ${token}` } })
      setPosts(res.data.posts)
    }
    if (token) load()
  }, [token])

  // Load comments for each post automatically
  useEffect(() => {
    async function loadComments () {
      const map = {}
      for (const p of posts) {
        const res = await api.get(`/posts/${p._id}/comments`, { headers: { Authorization: `Bearer ${token}` } })
        map[p._id] = res.data.comments || []
      }
      setCommentsMap(map)
      // open all by default
      const opens = {}
      for (const p of posts) opens[p._id] = true
      setOpenMap(opens)
    }
    if (token && posts.length) loadComments()
  }, [token, posts])
  async function handleDelete (id) {
    if (!window.confirm('Delete this post?')) return
    await api.delete(`/posts/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    setPosts(ps => ps.filter(x => x._id !== id))
  }
  async function toggleComments (id) {
    setOpenMap(m => ({ ...m, [id]: !m[id] }))
    if (!commentsMap[id]) {
      setCommentsMap(m => ({ ...m, [id]: 'loading' }))
      const res = await api.get(`/posts/${id}/comments`, { headers: { Authorization: `Bearer ${token}` } })
      setCommentsMap(m => ({ ...m, [id]: res.data.comments || [] }))
    }
  }
  return (
    <div className="card">
      <h2>Posts</h2>
      {posts.map(p => (
        <div key={p._id} className="card" style={{ position: 'relative' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>{p.content} — {p.status} — {(p.createdAt ? new Date(p.createdAt) : new Date()).toLocaleString()}</div>
            <div className="row" style={{ gap: 8 }}>
              <button type="button" className="btn secondary sm" onClick={() => toggleComments(p._id)}>{openMap[p._id] ? 'Hide' : 'Comments'}</button>
              <button type="button" className="btn secondary sm" onClick={() => handleDelete(p._id)}>Delete</button>
            </div>
          </div>
          {p.mediaUrl ? (
            <img crossOrigin="anonymous" src={`${api.defaults.baseURL.replace(/\/api$/, '')}${p.mediaUrl}`} alt="post" style={{ maxWidth: '100%', marginTop: 8, borderRadius: 6 }} />
          ) : null}
          {openMap[p._id] && (
            <div className="card" style={{ marginTop: 8 }}>
              <h3 style={{ marginTop: 0 }}>Comments</h3>
              {(!commentsMap[p._id]) && <div>Loading...</div>}
              {Array.isArray(commentsMap[p._id]) && commentsMap[p._id].map(c => (
                <div key={c._id} className="card">
                  <div style={{ fontSize: 12, color: '#555' }}>[{c.provider}] {new Date(c.createdAt).toLocaleString()}</div>
                  <div>{c.text}</div>
                </div>
              ))}
              {Array.isArray(commentsMap[p._id]) && !commentsMap[p._id].length && <div>No comments yet.</div>}
            </div>
          )}
        </div>
      ))}
      {!posts.length && <div>No posts yet.</div>}
    </div>
  )
}
