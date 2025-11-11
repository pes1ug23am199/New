import React, { useContext, useState } from 'react'
import api, { setAuthToken } from '../api'
import { AuthContext } from '../App'
import { useNavigate } from 'react-router-dom'

export default function OTPLogin () {
  const { setToken } = useContext(AuthContext)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [needsOtp, setNeedsOtp] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  return (
    <div className="card auth-card">
      <h2 className="title-center">Login</h2>
      {!needsOtp && (
        <>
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
                const { data } = await api.post('/auth/login', { email, password })
                if (data.otpRequired) { setNeedsOtp(true); setMsg('OTP sent to console (dev stub)') }
              } catch (e) { setMsg('Login failed') } finally { setLoading(false) }
            }}>Start Login</button>
          </div>
        </>
      )}
      {needsOtp && (
        <>
          <div className="form">
            <label className="label">One-Time Password</label>
            <input className="input" placeholder="6-digit code" value={otp} onChange={e => setOtp(e.target.value)} />
          </div>
          <div className="actions center">
            <button className="btn full" disabled={!otp || loading} onClick={async () => {
              try {
                setLoading(true)
                const { data } = await api.post('/auth/verify-otp', { email, otp })
                setToken(data.token)
                setAuthToken(data.token)
                localStorage.setItem('auth_token', data.token)
                setMsg('Logged in!')
                navigate('/dashboard')
              } catch (e) { setMsg('OTP invalid') } finally { setLoading(false) }
            }}>Verify OTP</button>
          </div>
        </>
      )}
      <div>{msg}</div>
    </div>
  )
}
