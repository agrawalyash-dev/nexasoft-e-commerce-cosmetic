'use client'

import { MapPin } from 'lucide-react'
import React from 'react'
import type { Address } from '@/payload-types'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'

type Props = {
  address: Partial<Omit<Address, 'country'>> & { country?: string } // Allow address to be partial and entirely optional as this is entirely for display purposes
  /**
   * Completely override the default actions
   */
  actions?: React.ReactNode
  /**
   * Insert elements before the actions
   */
  beforeActions?: React.ReactNode
  /**
   * Insert elements after the actions
   */
  afterActions?: React.ReactNode
  /**
   * Hide all actions
   */
  hideActions?: boolean
}

const countryName = (code: string) => {
  try {
    return code.length === 2
      ? (new Intl.DisplayNames(['en'], { type: 'region' }).of(code.toUpperCase()) ?? code)
      : code
  } catch {
    return code
  }
}

export const AddressItem: React.FC<Props> = ({
  address,
  actions,
  hideActions = false,
  beforeActions,
  afterActions,
}) => {
  if (!address) {
    return null
  }

  return (
    <div className="flex items-start gap-4">
      <MapPin className="mt-1 size-[1.1rem] shrink-0 text-rose-deep" strokeWidth={1.5} />
      <div className="grow text-[0.9375rem] leading-relaxed text-taupe">
        <p className="font-medium text-cocoa">
          {address.title && <span>{address.title} </span>}
          {address.firstName} {address.lastName}
        </p>
        {address.company && <p>{address.company}</p>}
        <p>
          {address.addressLine1}
          {address.addressLine2 && <>, {address.addressLine2}</>}
        </p>
        <p>
          {[address.city, address.state].filter(Boolean).join(', ')} {address.postalCode}
        </p>
        {address.country && <p>{countryName(address.country)}</p>}
        {address.phone && <p className="mt-1">{address.phone}</p>}
      </div>

      {!hideActions && address.id && (
        <div className="flex shrink-0 flex-col gap-2">
          {actions ? (
            actions
          ) : (
            <>
              {beforeActions}
              {address.id && (
                <CreateAddressModal
                  addressID={address.id}
                  buttonText={'Edit'}
                  initialData={address}
                  modalTitle={'Edit address'}
                />
              )}
              {afterActions}
            </>
          )}
        </div>
      )}
    </div>
  )
}
