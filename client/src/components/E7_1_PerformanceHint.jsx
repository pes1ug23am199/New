import React, { Suspense, lazy, memo } from 'react'

const HeavyInfo = lazy(() => import('./HeavyInfo'))

function PerformanceHint() {
  return (
    <div className="card p-4">
      <h2 className="text-xl font-semibold mb-2">🚀 Quick Page Loading</h2>
      <p className="mb-3">
        The app uses code-splitting, lazy loading, and minimal CSS for smooth performance.
        Always build in <strong>production mode</strong> to enable optimization.
      </p>

      <Suspense fallback={<div>Loading performance details...</div>}>
        <HeavyInfo />
      </Suspense>
    </div>
  )
}

export default memo(PerformanceHint)
