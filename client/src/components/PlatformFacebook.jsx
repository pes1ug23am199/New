import React, { useContext, useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function PlatformFacebook () {
  return <ProviderPage provider="facebook" color="#1877f2" />
}

export function PlatformInstagram () { return <ProviderPage provider="instagram" color="#e1306c" /> }
export function PlatformX () { return <ProviderPage provider="x" color="#000000" /> }

function ProviderPage ({ provider, color }) {
  const { token } = useContext(AuthContext)
  const [data, setData] = useState({ posts: [], comments: [] })
  useEffect(() => {
    async function load () {
      const res = await api.get(`/engagement/provider/${provider}`, { headers: { Authorization: `Bearer ${token}` } })
      setData(res.data)
    }
    if (token) load()
  }, [token, provider])
  return (
    <div className="card">
      <h2 style={{ borderLeft: `6px solid ${color}`, paddingLeft: 8, marginLeft: -8, textTransform: 'capitalize' }}>{provider} Feed</h2>
      <div className="grid cols-2" style={{ gap: 12 }}>
        <div className="card">
          <h3>Published Posts</h3>
          {data.posts.map(p => (
            <div key={p._id} className="card">
              <div style={{ fontSize: 12, color: '#555' }}>{new Date(p.publishedAt || p.createdAt).toLocaleString()}</div>
              <div style={{ fontWeight: 500, marginTop: 6 }}>{p.content}</div>
              {p.mediaUrl && <img src={`${api.defaults.baseURL.replace(/\/api$/, '')}${p.mediaUrl}`} alt="media" style={{ maxWidth: '100%', marginTop: 6, borderRadius: 6 }} />}
            </div>
          ))}
          {!data.posts.length && <div>No posts yet.</div>}
        </div>
        <div className="card">
          <h3>Comments</h3>
          {data.comments.map(c => (
            <div key={c._id} className="card">{c.text} <span style={{ fontSize: 12, color: '#555' }}>— {new Date(c.createdAt).toLocaleString()}</span></div>
          ))}
          {!data.comments.length && <div>No comments yet.</div>}
        </div>
      </div>
    </div>
  )
}
