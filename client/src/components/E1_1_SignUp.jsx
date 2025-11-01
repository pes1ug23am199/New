import React, { useState } from 'react'
import api from '../api'

export default function SignUp () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  return (
    <div className="card auth-card">
      <h2 className="title-center">Create your account</h2>
      <div className="form">
        <label className="label">Email</label>
        <input className="input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" placeholder="••••••••" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      </div>
      <div className="actions center">
        <button className="btn full" disabled={!email || !password || loading} onClick={async () => {
          try {
            setLoading(true)
            const { data } = await api.post('/auth/signup', { email, password })
            setMsg(data.ok ? 'Signed up. Now login.' : 'Could not sign up')
          } catch (e) { setMsg('Error creating account') } finally { setLoading(false) }
        }}>Create Account</button>  
      </div>
      {msg && <div>{msg}</div>}
    </div>
  )
}
