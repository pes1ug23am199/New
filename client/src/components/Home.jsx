import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../App'
import api from '../api'

export default function Home () {
  const { token } = useContext(AuthContext)
  const [posts, setPosts] = React.useState([])
  React.useEffect(() => {
    async function load () {
      try {
        const res = await api.get('/posts')
        const all = res.data.posts || []
        setPosts(all.filter(p => p.status === 'published').slice(0, 6))
      } catch (e) {
        console.error('Failed to load posts', e)
      }
    }
    if (token) load()
  }, [token])
  return (
    <div>
      <div className="card" style={{ background: 'linear-gradient(90deg,#0ea5e9,#10b981)', color: 'white' }}><h2>Welcome to SMM</h2><div>Manage your social accounts, schedule posts, and track engagement.</div></div>
      <div className="home-grid">
        <div className="card"><h3>Accounts</h3><div>Link your Facebook/Instagram/X accounts.</div><div className="card-footer"><Link className="btn" to="/accounts/link">Link Accounts</Link></div></div>
        <div className="card"><h3>Compose</h3><div>Write and schedule posts with retries.</div><div className="card-footer"><Link className="btn" to="/posts/compose">Compose</Link></div></div>
        <div className="card"><h3>Dashboard</h3><div>See latest posts, messages and followers.</div><div className="card-footer"><Link className="btn" to="/dashboard">Open Dashboard</Link></div></div>
        <div className="card"><h3>Analytics</h3><div>View metrics and export reports.</div><div className="card-footer"><Link className="btn" to="/analytics">View Analytics</Link></div></div>
      </div>
      {token && (
        <div className="card">
          <h3>Latest Published Posts</h3>
          <div className="grid cols-3" style={{ gap: 12 }}>
            {posts.map(p => (
              <div key={p._id} className="card">
                <div style={{ fontSize: 12, color: '#555' }}>{new Date(p.publishedAt || p.createdAt).toLocaleString()}</div>
                <div style={{ fontWeight: 500, marginTop: 6 }}>{p.content}</div>
{p.mediaUrl && <img crossOrigin="anonymous" src={`${api.defaults.baseURL.replace(/\/api$/, '')}${p.mediaUrl}`} alt="media" style={{ maxWidth: '100%', marginTop: 6, borderRadius: 6 }} />}
                <div style={{ marginTop: 8 }}>
                  {(p.targetAccounts || []).map(ac => (
                    <span key={ac} className="badge" style={{ marginRight: 6, background: ac === 'facebook' ? '#1877f2' : ac === 'instagram' ? '#e1306c' : '#000', color: 'white', padding: '2px 6px', borderRadius: 4 }}>{ac}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="card-footer">
            <Link className="btn" to="/inbox">Open Inbox</Link>
            <Link className="btn secondary" to="/posts/list">All Posts</Link>
          </div>
        </div>
      )}
      {!token && <div className="card"><div className="actions center"><Link className="btn" to="/auth/signup">Sign Up</Link><Link className="btn secondary" to="/auth/login">Login</Link></div></div>}
    </div>
  )
}
