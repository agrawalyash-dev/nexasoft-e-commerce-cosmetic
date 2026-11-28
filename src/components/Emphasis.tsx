import React from 'react'

/**
 * Renders "Made for *Indian* weather" with the starred words in italic.
 * Lets editors add the serif-italic accent from the admin without HTML.
 */
export function Emphasis({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean)

  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <em className={className ?? 'italic text-gold'} key={i}>
            {part.slice(1, -1)}
          </em>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  )
}

/** Plain text version for metadata and alt text */
export const stripEmphasis = (text: string) => text.replace(/\*([^*]+)\*/g, '$1')
