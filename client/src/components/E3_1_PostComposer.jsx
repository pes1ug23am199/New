import React, { useContext, useState } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function PostComposer () {
  const { token } = useContext(AuthContext)
  const [content, setContent] = useState('')
  function nowLocalMinutes () {
    const d = new Date();
    d.setSeconds(0, 0)
    const pad = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const [scheduledFor, setScheduledFor] = useState(() => nowLocalMinutes())
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [accounts, setAccounts] = useState([])
  const [targets, setTargets] = useState([])
  const [mode, setMode] = useState('now') // 'now' | 'schedule'

  React.useEffect(() => {
    async function loadAccounts () {
      try {
        const res = await api.get('/accounts/summary', { headers: { Authorization: `Bearer ${token}` } })
        const connected = (res.data.accounts || []).filter(a => a.connected).map(a => a.provider)
        setAccounts(connected)
        setTargets(connected) // default to all connected
      } catch (e) {
        console.error('Failed to load accounts summary', e)
      }
    }
    if (token) loadAccounts()
  }, [token])

  const minWhen = nowLocalMinutes()

  // If user switches to schedule and time is empty, set to now
  React.useEffect(() => {
    if (mode === 'schedule' && !scheduledFor) setScheduledFor(nowLocalMinutes())
  }, [mode])

  async function handleSubmit () {
    try {
      setLoading(true)
      const form = new FormData()
      form.append('content', content)
      form.append('mode', mode)
      if (mode === 'schedule' && scheduledFor) form.append('scheduledFor', scheduledFor)
      if (image) form.append('image', image)
      form.append('targetAccounts', JSON.stringify(targets))
      const res = await api.post('/posts', form, { headers: { Authorization: `Bearer ${token}` } })
      setMsg(`${mode === 'now' ? 'Published' : 'Scheduled'} with id ${res.data.post._id}`)
      setContent('')
      setScheduledFor(nowLocalMinutes())
      setImage(null)
      setPreview('')
    } catch (e) {
      setMsg('Failed to submit')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>Write & Schedule Posts</h2>

      <div className="label">Delivery</div>
      <div className="row">
        <button type="button" className={`btn ${mode === 'now' ? '' : 'secondary'}`} onClick={() => setMode('now')}>Post Now</button>
        <button type="button" className={`btn ${mode === 'schedule' ? '' : 'secondary'}`} onClick={() => setMode('schedule')}>Schedule</button>
      </div>

      <div className="label" style={{ marginTop: 12 }}>Post to accounts</div>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        {accounts.map(p => {
          const active = targets.includes(p)
          const color = p === 'facebook' ? '#1877f2' : p === 'instagram' ? '#e1306c' : '#000'
          return (
            <button type="button" key={p} onClick={() => {
              setTargets(t => (t.includes(p) ? t.filter(x => x !== p) : [...t, p]))
            }} className="btn sm" style={{
              background: active ? `linear-gradient(135deg, ${color}, ${color})` : 'linear-gradient(135deg, var(--bg-tertiary), #475569)',
              border: `1px solid ${active ? color : 'rgba(99,102,241,0.2)'}`,
              color: 'white', marginRight: 8, marginBottom: 8
            }}>{p}</button>
          )
        })}
        {!accounts.length && <div style={{ color: '#94a3b8' }}>No linked accounts. Link some in Accounts.</div>}
      </div>
      <div className="row" style={{ gap: 8, marginTop: 4 }}>
        <button type="button" className="btn secondary sm" onClick={() => setTargets(accounts)}>Select All</button>
        <button type="button" className="btn secondary sm" onClick={() => setTargets([])}>Clear</button>
      </div>
      <textarea className="input" rows="3" placeholder="What's new?" value={content} onChange={e => setContent(e.target.value)} />

      <div className="label">Image</div>
      <label htmlFor="image-input" className="card" style={{ textAlign: 'center', cursor: 'pointer', padding: 16 }}>
        <div style={{ color: '#94a3b8' }}>Click to choose or drag-n-drop an image</div>
        <input id="image-input" style={{ display: 'none' }} className="input" type="file" accept="image/*" onChange={e => {
          const file = e.target.files && e.target.files[0]
          setImage(file || null)
          if (file) {
            const url = URL.createObjectURL(file)
            setPreview(url)
          } else {
            setPreview('')
          }
        }} />
      </label>
      {preview && (
        <div className="card" style={{ padding: 12 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div style={{ color: '#94a3b8' }}>{image?.name}</div>
            <button type="button" className="btn secondary sm" onClick={() => { setImage(null); setPreview('') }}>Remove</button>
          </div>
          <img src={preview} alt="preview" style={{ maxWidth: '100%', marginTop: 8, borderRadius: 6 }} />
        </div>
      )}

      {mode === 'schedule' && (
        <>
          <div className="label">Schedule for</div>
          <input className="input" type="datetime-local" min={minWhen} value={scheduledFor} onChange={e => {
            const v = e.target.value
            if (v && v < minWhen) return // ignore past selection
            setScheduledFor(v)
          }} />
        </>
      )}

      <div className="actions">
        <button className="btn" disabled={!token || !content || !targets.length || (mode === 'schedule' && !scheduledFor) || loading} onClick={handleSubmit}>
          {mode === 'now' ? 'Post Now' : 'Schedule'}
        </button>
      </div>
      <div>{msg}</div>
    </div>
  )
}
