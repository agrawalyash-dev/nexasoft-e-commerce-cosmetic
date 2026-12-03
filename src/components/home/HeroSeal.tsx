import React from 'react'

/** Round badge whose words turn slowly around a leaf */
export function HeroSeal({ className }: { className?: string }) {
  const words = 'Toxin free · No parabens · No sulfates · '
  return (
    <div className={className}>
      <svg aria-hidden className="size-full" viewBox="0 0 120 120">
        <defs>
          <path d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" id="hero-seal-path" />
        </defs>
        <g className="hero-spin" style={{ transformBox: 'view-box', transformOrigin: 'center' }}>
          <text
            fill="currentColor"
            fontFamily="var(--font-sans)"
            fontSize="8.6"
            fontWeight="600"
            letterSpacing="1.6"
          >
            <textPath href="#hero-seal-path">{words.toUpperCase()}</textPath>
          </text>
        </g>
        <circle cx="60" cy="60" fill="none" r="30" stroke="currentColor" strokeOpacity="0.25" />
        <g transform="translate(60 60)">
          <path d="M-12 10 C-14 -6 -2 -16 14 -14 C14 2 4 14 -12 10 Z" fill="#c49a45" />
          <path d="M-12 10 L8 -8" stroke="#fbf8f1" strokeWidth="1.4" />
        </g>
      </svg>
      <span className="sr-only">Toxin free, no parabens, no sulfates</span>
    </div>
  )
}
