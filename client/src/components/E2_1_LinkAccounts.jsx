import React, { useContext, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function LinkAccounts () {
  const { token } = useContext(AuthContext)
  const [provider, setProvider] = useState('facebook')
  const [username, setUsername] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  return (
    <div className="card">
      <h2>Link Social Accounts</h2>
      <div className="grid cols-2">
        <select className="input" value={provider} onChange={e => setProvider(e.target.value)}>
          <option value="facebook">Facebook</option>
          <option value="instagram">Instagram</option>
          <option value="x">X</option>
        </select>
        <input className="input" placeholder="username" value={username} onChange={e => setUsername(e.target.value)} />
        <input className="input" placeholder="access token" value={accessToken} onChange={e => setAccessToken(e.target.value)} />
      </div>
      <div className="actions">
        <button className="btn" disabled={!token || !accessToken || loading} onClick={async () => {
          try {
            setLoading(true)
            const res = await api.post('/accounts/link', { provider, username, accessToken }, { headers: { Authorization: `Bearer ${token}` } })
            setMsg(res.data.ok ? 'Linked!' : 'Link failed')
          } catch (e) { setMsg('Link failed') } finally { setLoading(false) }
        }}>Link</button>
      </div>
      <div>{msg}</div>
    </div>
  )
}
