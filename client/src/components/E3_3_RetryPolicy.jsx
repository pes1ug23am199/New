import React from 'react'

export default function RetryPolicy () {
  return (
    <div className="card">
      <h2>Automatic Retry</h2>
      <div>Retries with exponential backoff are enabled on the server. Create a post containing the word &quot;FAIL&quot; to see retries.</div>
    </div>
  )
}
