'use client'

import { MapPin } from 'lucide-react'
import React from 'react'
import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
import { AddressItem } from '@/components/addresses/AddressItem'

export const AddressListing: React.FC = () => {
  const { addresses } = useAddresses()

  if (!addresses || addresses.length === 0) {
    return (
      <div className="flex items-center gap-4 rounded-md border border-dashed border-line px-5 py-6 text-taupe">
        <MapPin className="size-5 shrink-0 text-rose-deep" strokeWidth={1.5} />
        <p>You have not saved an address yet. Add one to check out faster next time.</p>
      </div>
    )
  }

  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-2">
        {addresses.map((address) => (
          <li className="rounded-md border border-line bg-card p-5" key={address.id}>
            <AddressItem address={address} />
          </li>
        ))}
      </ul>
    </div>
  )
}
