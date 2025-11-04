import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function PostList () {
  const { token } = useContext(AuthContext)
  const [posts, setPosts] = useState([])
  useEffect(() => {
    async function load () {
      const res = await api.get('/posts', { headers: { Authorization: `Bearer ${token}` } })
      setPosts(res.data.posts)
    }
    if (token) load()
  }, [token])
  return (
    <div className="card">
      <h2>Posts</h2>
      {posts.map(p => (
        <div key={p._id} className="card">{p.content} — {p.status} — {(p.createdAt ? new Date(p.createdAt) : new Date()).toLocaleString()}</div>
      ))}
    </div>
  )
}
