import React, { useContext } from 'react'
import { AuthContext } from '../App'

export default function RBAC () {
  const { role, setRole } = useContext(AuthContext)
  return (
    <div className="card">
      <h2>E1.4 Role Based Access</h2>
      <select className="input" value={role} onChange={e => setRole(e.target.value)}>
        <option value="admin">admin</option>
        <option value="editor">editor</option>
        <option value="viewer">viewer</option>
      </select>
      <div className="card">Current role: <b>{role}</b></div>
      {role !== 'viewer' && <div className="badge">Editing allowed</div>}
      {role === 'admin' && <div className="badge">Admin features enabled</div>}
    </div>
  )
}
