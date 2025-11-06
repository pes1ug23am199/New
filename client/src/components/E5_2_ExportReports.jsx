import React, { useContext } from 'react'
import api from '../api'
import { AuthContext } from '../App'

export default function ExportReports () {
  const { token } = useContext(AuthContext)

  const download = async (path, filename) => {
    const res = await api.get(path, { headers: { Authorization: `Bearer ${token}` }, responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="card">
      <h2>Export Reports</h2>
      <div className="actions">
        <button className="btn" disabled={!token} onClick={() => download('/reports/export/csv', 'report.csv')}>Download CSV</button>
        <button className="btn secondary" disabled={!token} onClick={() => download('/reports/export/pdf', 'report.pdf')}>Download PDF</button>
      </div>
    </div>
  )
}
