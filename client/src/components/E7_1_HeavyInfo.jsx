import React from 'react'

export default function HeavyInfo() {
  return (
    <div className="text-sm text-gray-700">
      <ul className="list-disc pl-5">
        <li>Uses React lazy loading for better first paint times.</li>
        <li>Minified JS and CSS bundles in production.</li>
        <li>Images optimized via lazy loading or compression.</li>
        <li>Code-splitting routes to load only what’s needed.</li>
      </ul>
    </div>
  )
}
