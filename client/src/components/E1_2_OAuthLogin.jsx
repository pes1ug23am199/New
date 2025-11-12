import React, { useContext, useState } from 'react'
import api, { setAuthToken } from '../api'
import { AuthContext } from '../App'
import { useNavigate } from 'react-router-dom'

export default function OAuthLogin () {
  const { setToken } = useContext(AuthContext)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [provider, setProvider] = useState('google')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  return (
    <div className="card auth-card">
      <h2 className="title-center">Login with Google/Facebook</h2>
      <div className="form">
        <label className="label">Provider</label>
        <select className="input" value={provider} onChange={e => setProvider(e.target.value)}>
          <option value="google">Google</option>
          <option value="facebook">Facebook</option>
        </select>
        <label className="label">Email</label>
        <input className="input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="actions center">
        <button className="btn full" disabled={!email || loading} onClick={async () => {
          try {
            setLoading(true)
            const { data } = await api.post('/auth/oauth', { email, provider })
            setToken(data.token)
            setAuthToken(data.token)
            localStorage.setItem('auth_token', data.token)
            setMsg('Logged in with ' + provider)
            navigate('/dashboard')
          } catch (e) { setMsg('Login failed') } finally { setLoading(false) }
        }}>Login via OAuth</button>
      </div>
      <div>{msg}</div>
    </div>
  )
}
