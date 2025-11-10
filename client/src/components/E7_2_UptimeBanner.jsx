import React, { useEffect, useState } from 'react'

export default function UptimeBanner() {
  const [healthStatus, setHealthStatus] = useState('checking...')
  const [isHealthy, setIsHealthy] = useState(false)

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/security/health`)
        const data = await res.json()
        if (res.ok && data.status === 'ok') {
          setHealthStatus('All systems operational')
          setIsHealthy(true)
        } else {
          setHealthStatus('Degraded performance')
        }
      } catch {
        setHealthStatus('Service unavailable')
      }
    }
    checkHealth()
  }, [])

  return (
    <div
      className={`card p-4 flex flex-col sm:flex-row items-center justify-between ${
        isHealthy ? 'bg-green-50' : 'bg-red-50'
      }`}
    >
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">🌐 Platform Availability</h2>
        <span
          className={`px-2 py-1 text-sm rounded-full ${
            isHealthy ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
          }`}
        >
          {isHealthy ? 'Online' : 'Offline'}
        </span>
      </div>

      <p className="text-sm text-gray-700 mt-2 sm:mt-0">
        Target uptime: <strong>99.9%</strong> • Status: {healthStatus}{' '}
        <a
          href="http://localhost:4000/api/security/health"
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 underline ml-1"
        >
          Check /health
        </a>
      </p>
    </div>
  )
}
