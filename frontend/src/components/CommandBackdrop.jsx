import React from 'react'

export default function CommandBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 hidden dark:block" aria-hidden="true">
      {/* Subtle atmospheric royal purple + warm gold radial glows */}
      <div className="absolute -top-40 left-1/4 w-[620px] h-[620px] rounded-full bg-[#581c87]/15 blur-[130px]" />
      <div className="absolute bottom-0 right-1/5 w-[480px] h-[480px] rounded-full bg-[#facc15]/[0.04] blur-[120px]" />

      {/* Precision geospatial coordinate grid */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="aegis-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#c4b5fd" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#aegis-grid)" />
      </svg>

      {/* Subtle orbital earth/network arcs */}
      <svg className="absolute -right-32 -top-24 w-[680px] h-[680px] opacity-[0.08]" viewBox="0 0 400 400" fill="none">
        <circle cx="200" cy="200" r="150" stroke="#facc15" strokeWidth="0.7" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="110" stroke="#c4b5fd" strokeWidth="0.6" />
        <circle cx="200" cy="200" r="70" stroke="#c4b5fd" strokeWidth="0.5" strokeDasharray="2 4" />
        <circle cx="94" cy="142" r="3" fill="#facc15" />
        <circle cx="305" cy="180" r="2.5" fill="#fde68a" />
        <circle cx="220" cy="308" r="2.5" fill="#c4b5fd" />
      </svg>
    </div>
  )
}
