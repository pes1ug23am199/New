import React from 'react'

export default function ResponsiveLayout({ children }) {
  return (
    <div
      className="
        grid gap-4 p-4
        grid-cols-1
        sm:grid-cols-2
        md:grid-cols-3
        lg:grid-cols-4
      "
    >
      {children}
    </div>
  )
}
