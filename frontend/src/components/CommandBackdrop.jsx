import React, { Suspense, lazy } from 'react'

const Earth3DBackdrop = lazy(() => import('./Earth3DBackdrop'))

export default function CommandBackdrop({ intense = false }) {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 hidden dark:block" aria-hidden="true">
        {/* Subtle atmospheric royal purple + warm gold radial glows */}
        <div className="absolute -top-40 left-1/4 w-[620px] h-[620px] rounded-full bg-[#581c87]/18 blur-[130px]" />
        <div className="absolute bottom-0 right-1/5 w-[480px] h-[480px] rounded-full bg-[#facc15]/[0.05] blur-[120px]" />

        {/* Precision geospatial coordinate grid */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="aegis-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#c4b5fd" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#aegis-grid)" />
        </svg>
      </div>

      <Suspense fallback={null}>
        <Earth3DBackdrop opacityClass={intense ? 'opacity-85' : 'opacity-35'} />
      </Suspense>
    </>
  )
}
