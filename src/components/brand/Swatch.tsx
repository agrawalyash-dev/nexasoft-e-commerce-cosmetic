import { cn } from '@/utilities/cn'
import React from 'react'

/**
 * Hand-drawn product swatches, like the smears on a makeup counter tester card.
 * Purely decorative.
 */
const strokes = [
  'M14 62c6-22 30-36 62-38 34-2 66 4 94 10 14 3 22 14 18 26-5 15-24 20-44 21-30 2-58 6-88 3C30 82 9 79 14 62Z',
  'M10 58c2-18 22-30 50-33 40-4 72-10 104-2 18 5 28 17 24 31-4 13-20 18-38 18-26 1-52 8-80 7-36-1-62-3-60-21Z',
  'M18 66c-6-20 14-38 46-42 30-4 60 2 90 0 22-2 36 10 34 26-2 14-18 22-40 24-34 3-64 2-96 4-18 1-30-1-34-12Z',
  'M12 55c8-17 34-28 70-30 28-2 58 3 84 10 16 4 24 15 20 27-5 14-26 17-46 17-32 0-60 9-92 6-28-3-44-14-36-30Z',
]

const sheens = [
  'M44 44c30-8 70-8 104-2',
  'M40 40c34-6 72-8 108 0',
  'M48 46c28-6 62-6 96-4',
  'M42 42c32-6 66-6 100 0',
]

export function Swatch({
  color,
  index = 0,
  className,
}: {
  color: string
  index?: number
  className?: string
}) {
  const i = index % strokes.length

  return (
    <svg aria-hidden="true" className={cn('h-auto w-full', className)} viewBox="0 0 200 100">
      <path d={strokes[i]} fill={color} />
      <path
        d={sheens[i]}
        fill="none"
        opacity="0.28"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="5"
      />
    </svg>
  )
}

/** Shade colours, named the way a makeup counter would. Cycled for categories. */
export const shades = [
  { name: 'Gulab', color: '#C98289' },
  { name: 'Kesar', color: '#D49A55' },
  { name: 'Mitti', color: '#9A654E' },
  { name: 'Chandan', color: '#E2C3A2' },
  { name: 'Kumkum', color: '#A2434E' },
  { name: 'Mehendi', color: '#7F8459' },
]
