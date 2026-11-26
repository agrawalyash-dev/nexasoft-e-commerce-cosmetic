import clsx from 'clsx'
import React from 'react'

import { Price } from '@/components/Price'

type Props = {
  amount: number
  position?: 'bottom' | 'center'
  title: string
}

export const Label: React.FC<Props> = ({ amount, position = 'bottom', title }) => {
  return (
    <div
      className={clsx('absolute bottom-0 left-0 flex w-full px-4 pb-4 @container/label', {
        '': position === 'center',
      })}
    >
      <div className="flex items-end justify-between text-sm grow font-semibold ">
        <h3 className="mr-4 line-clamp-2 rounded-full bg-ivory/90 px-4 py-2 font-display text-base font-normal leading-none text-cocoa backdrop-blur-md">
          {title}
        </h3>

        <Price
          amount={amount}
          className="flex-none rounded-full bg-cocoa px-3 py-2 text-ivory"
          currencyCodeClassName="hidden @[275px]/label:inline"
        />
      </div>
    </div>
  )
}
