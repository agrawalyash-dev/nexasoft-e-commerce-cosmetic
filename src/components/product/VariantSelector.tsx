'use client'

import type { Product } from '@/payload-types'

import { createUrl } from '@/utilities/createUrl'
import clsx from 'clsx'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import React, { useState, useTransition } from 'react'

export function VariantSelector({ product }: { product: Product }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const variants = product.variants?.docs
  const variantTypes = product.variantTypes
  const [isPending, startTransition] = useTransition()
  const [pendingOption, setPendingOption] = useState<string | null>(null)
  const hasVariants = Boolean(product.enableVariants && variants?.length && variantTypes?.length)

  if (!hasVariants) {
    return null
  }

  return variantTypes?.map((type) => {
    if (!type || typeof type !== 'object') {
      return <></>
    }

    const options = type.options?.docs

    if (!options || !Array.isArray(options) || !options.length) {
      return <></>
    }

    return (
      <dl key={type.id}>
        <dt className="mb-3 text-sm">
          <span className="font-medium text-cocoa">{type.label}</span>
          {(() => {
            const selected = options.find(
              (option) =>
                option &&
                typeof option === 'object' &&
                searchParams.get(type.name) === String(option.id),
            )
            return selected && typeof selected === 'object' ? (
              <span className="text-taupe">: {selected.label}</span>
            ) : (
              <span className="text-taupe">: choose one</span>
            )
          })()}
        </dt>
        <dd className="flex flex-wrap gap-2">
          <React.Fragment>
            {options?.map((option) => {
              if (!option || typeof option !== 'object') {
                return <></>
              }

              const optionID = option.id
              const optionKeyLowerCase = type.name

              // Base option params on current params so we can preserve any other param state in the url.
              const optionSearchParams = new URLSearchParams(searchParams.toString())

              // Remove image and variant ID from this search params so we can loop over it safely.
              optionSearchParams.delete('variant')
              optionSearchParams.delete('image')

              // Update the option params using the current option to reflect how the url *would* change,
              // if the option was clicked.
              optionSearchParams.set(optionKeyLowerCase, String(optionID))

              const currentOptions = Array.from(optionSearchParams.values())

              let isAvailableForSale = true

              // Find a matching variant
              if (variants) {
                const matchingVariant = variants
                  .filter((variant) => typeof variant === 'object')
                  .find((variant) => {
                    if (!variant.options || !Array.isArray(variant.options)) return false

                    // Check if all variant options match the current options in the URL
                    return variant.options.every((variantOption) => {
                      if (typeof variantOption !== 'object')
                        return currentOptions.includes(String(variantOption))

                      return currentOptions.includes(String(variantOption.id))
                    })
                  })

                if (matchingVariant) {
                  // If we found a matching variant, set the variant ID in the search params.
                  optionSearchParams.set('variant', String(matchingVariant.id))

                  if (matchingVariant.inventory && matchingVariant.inventory > 0) {
                    isAvailableForSale = true
                  } else {
                    isAvailableForSale = false
                  }
                }
              }

              const optionUrl = createUrl(pathname, optionSearchParams)

              // The option is active if it's in the url params.
              const isActive =
                Boolean(isAvailableForSale) &&
                searchParams.get(optionKeyLowerCase) === String(optionID)

              return (
                <button
                  aria-disabled={!isAvailableForSale}
                  aria-pressed={isActive}
                  className={clsx(
                    'h-11 min-w-[3.5rem] cursor-pointer rounded-full border px-5 text-sm transition-colors',
                    isActive
                      ? 'border-cocoa bg-cocoa text-ivory'
                      : 'border-line bg-card text-cocoa hover:border-cocoa',
                    !isAvailableForSale &&
                      'cursor-not-allowed text-taupe/60 line-through decoration-taupe/50 hover:border-line',
                  )}
                  disabled={!isAvailableForSale}
                  key={option.id}
                  onClick={() => {
                    setPendingOption(String(optionID))
                    startTransition(() => {
                      router.replace(`${optionUrl}`, {
                        scroll: false,
                      })
                    })
                  }}
                  title={`${option.label}${!isAvailableForSale ? ' (out of stock)' : ''}`}
                  type="button"
                >
                  <span className="inline-flex items-center gap-2">
                    {isPending && pendingOption === String(optionID) ? (
                      <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                    ) : null}
                    {option.label}
                  </span>
                </button>
              )
            })}
          </React.Fragment>
        </dd>
      </dl>
    )
  })
}
