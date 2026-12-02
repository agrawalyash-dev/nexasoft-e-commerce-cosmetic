'use client'

import { Media } from '@/components/Media'
import { Message } from '@/components/Message'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import Link from 'next/link'
import React, { useCallback, useEffect, useState } from 'react'

import {
  useAddresses,
  useCart,
  useEcommerce,
  usePayments,
} from '@payloadcms/plugin-ecommerce/client/react'
import { CheckoutAddresses } from '@/components/checkout/CheckoutAddresses'
import { useResetStaleCart } from '@/providers/CartGuard'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import type { Address, Product, VariantOption } from '@/payload-types'
import type { DefaultDocumentIDType } from 'payload'
import { Checkbox } from '@/components/ui/checkbox'
import { AddressItem } from '@/components/addresses/AddressItem'
import { FormItem } from '@/components/forms/FormItem'
import { toast } from 'sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Banknote, Check, Lock, ShoppingBag, UserRound } from 'lucide-react'

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth()
  const { cart } = useCart()
  const { resetIfStale } = useResetStaleCart()
  const { clearSession } = useEcommerce()
  const [error, setError] = useState<null | string>(null)
  /**
   * State to manage the email input for guest checkout.
   */
  const [email, setEmail] = useState('')
  const [emailEditable, setEmailEditable] = useState(true)
  const { confirmOrder, initiatePayment } = usePayments()
  const { addresses } = useAddresses()
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddress, setBillingAddress] = useState<Partial<Address>>()
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [isPlacingOrder, setPlacingOrder] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const cartIsEmpty = !cart || !cart.items || !cart.items.length

  const canGoToPayment = Boolean(
    (email || user) && billingAddress && (billingAddressSameAsShipping || shippingAddress),
  )

  // On initial load wait for addresses to be loaded and check to see if we can prefill a default one
  useEffect(() => {
    if (!shippingAddress) {
      if (addresses && addresses.length > 0) {
        const defaultAddress = addresses[0]
        if (defaultAddress) {
          setBillingAddress(defaultAddress)
        }
      }
    }
  }, [addresses])

  useEffect(() => {
    return () => {
      setShippingAddress(undefined)
      setBillingAddress(undefined)
      setBillingAddressSameAsShipping(true)
      setEmail('')
      setEmailEditable(true)
    }
  }, [])

  const deliveryAddress = billingAddressSameAsShipping ? billingAddress : shippingAddress
  const deliveryPhoneMissing = Boolean(
    deliveryAddress && (deliveryAddress.phone || '').replace(/\D/g, '').length < 10,
  )

  /**
   * Cash on delivery: record the order intent, then confirm it straight away.
   * Nothing is charged online; the courier collects the cash.
   */
  const placeOrder = useCallback(async () => {
    if (isPlacingOrder) return
    setError(null)
    setPlacingOrder(true)

    const customerEmail = user ? undefined : email.trim().toLowerCase()

    try {
      const initiated = (await initiatePayment('cod', {
        additionalData: {
          ...(customerEmail ? { customerEmail } : {}),
          billingAddress,
          shippingAddress: deliveryAddress,
        },
      })) as { transactionID?: number | string }

      if (!initiated?.transactionID) throw new Error('Could not start the order.')

      const result = (await confirmOrder('cod', {
        additionalData: {
          transactionID: initiated.transactionID,
          ...(customerEmail ? { customerEmail } : {}),
        },
      })) as { orderID?: number | string; accessToken?: string }

      if (!result?.orderID) throw new Error('Could not confirm the order.')

      const queryParams = new URLSearchParams()
      if (customerEmail) queryParams.set('email', customerEmail)
      if (result.accessToken) queryParams.set('accessToken', result.accessToken)
      const queryString = queryParams.toString()

      setOrderPlaced(true)
      // The cart is now marked purchased on the server and must not be reused.
      // `clearCart()` would only empty it and keep the same cart ID, so the next
      // items would land in the already-ordered cart. Drop the whole cart
      // session and do a full navigation so the provider starts fresh.
      clearSession()
      window.location.assign(`/orders/${result.orderID}${queryString ? `?${queryString}` : ''}`)
    } catch (err) {
      let errorMessage = 'We could not place your order. Please try again.'
      try {
        const data = err instanceof Error ? JSON.parse(err.message) : {}
        if (data?.cause?.code === 'OutOfStock') {
          errorMessage = 'One or more items in your bag are out of stock.'
        }
      } catch {
        // message was not JSON
      }
      // If the bag belongs to an order that was already placed (or is no longer
      // readable), start a fresh bag instead of failing on every retry.
      if (await resetIfStale()) {
        toast.error('This bag was already ordered. Please add your items again.')
        return
      }
      setError(errorMessage)
      toast.error(errorMessage)
      setPlacingOrder(false)
    }
  }, [
    billingAddress,
    clearSession,
    confirmOrder,
    deliveryAddress,
    email,
    initiatePayment,
    isPlacingOrder,
    resetIfStale,
    user,
  ])

  if (cartIsEmpty && (isPlacingOrder || orderPlaced)) {
    return (
      <div className="flex w-full flex-col items-center justify-center py-24">
        <p className="mb-8 text-center font-display text-2xl">Placing your order…</p>
        <LoadingSpinner />
      </div>
    )
  }

  if (cartIsEmpty) {
    return (
      <div className="flex w-full flex-col items-center py-24 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-petal text-rose-deep">
          <ShoppingBag className="size-7" strokeWidth={1.25} />
        </span>
        <h1 className="mt-6 font-display text-title">Your bag is empty</h1>
        <p className="mt-3 text-taupe">Add something you love and come back to check out.</p>
        <Button asChild className="mt-8">
          <Link href="/shop">Browse the shop</Link>
        </Button>
      </div>
    )
  }

  const contactDone = Boolean(user || (email && !emailEditable))
  const addressDone = Boolean(billingAddress && (billingAddressSameAsShipping || shippingAddress))

  return (
    <div className="grid w-full gap-10 pb-20 pt-8 md:pt-12 lg:grid-cols-12 lg:gap-12">
      <div className="flex flex-col gap-6 lg:col-span-7">
        <div>
          <h1 className="font-display text-title text-cocoa">Checkout</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-taupe">
            <Lock className="size-3.5" strokeWidth={1.75} />
            Pay cash on delivery
          </p>
        </div>

        <Step done={contactDone} number={1} title="Contact">
          {user ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2">
                <UserRound className="size-4 text-taupe" strokeWidth={1.5} />
                {user.email}
              </p>
              <Link
                className="text-sm text-taupe underline underline-offset-4 hover:text-cocoa"
                href="/logout"
              >
                Not you? Log out
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <p className="text-[0.9375rem] text-taupe">
                <Link
                  className="text-cocoa underline underline-offset-4"
                  href="/login?redirect=/checkout"
                >
                  Log in
                </Link>{' '}
                for a faster checkout, or continue as a guest.
              </p>
              <FormItem>
                <Label htmlFor="email">Email for order updates</Label>
                <Input
                  autoComplete="email"
                  disabled={!emailEditable}
                  id="email"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </FormItem>
              {emailEditable ? (
                <Button
                  className="self-start"
                  disabled={!email}
                  onClick={(e) => {
                    e.preventDefault()
                    setEmailEditable(false)
                  }}
                >
                  Continue as guest
                </Button>
              ) : (
                <button
                  className="self-start text-sm text-taupe underline underline-offset-4 hover:text-cocoa"
                  onClick={() => setEmailEditable(true)}
                  type="button"
                >
                  Change email
                </button>
              )}
            </div>
          )}
        </Step>

        <Step done={addressDone} number={2} title="Delivery address">
          {billingAddress ? (
            <AddressItem
              actions={
                <Button
                  disabled={isPlacingOrder}
                  onClick={(e) => {
                    e.preventDefault()
                    setBillingAddress(undefined)
                  }}
                  size="sm"
                  variant="outline"
                >
                  Change
                </Button>
              }
              address={billingAddress}
            />
          ) : user ? (
            <CheckoutAddresses
              description="Pick one of your saved addresses or add a new one."
              heading="Your addresses"
              setAddress={setBillingAddress}
            />
          ) : (
            <CreateAddressModal
              callback={(address) => {
                setBillingAddress(address)
              }}
              disabled={!email || Boolean(emailEditable)}
              skipSubmission={true}
            />
          )}

          <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
            <Checkbox
              checked={billingAddressSameAsShipping}
              disabled={Boolean(isPlacingOrder || (!user && (!email || Boolean(emailEditable))))}
              id="shippingTheSameAsBilling"
              onCheckedChange={(state) => {
                setBillingAddressSameAsShipping(state as boolean)
              }}
            />
            <Label className="font-normal" htmlFor="shippingTheSameAsBilling">
              Billing address is the same as delivery
            </Label>
          </div>

          {!billingAddressSameAsShipping && (
            <div className="mt-6">
              {shippingAddress ? (
                <AddressItem
                  actions={
                    <Button
                      disabled={isPlacingOrder}
                      onClick={(e) => {
                        e.preventDefault()
                        setShippingAddress(undefined)
                      }}
                      size="sm"
                      variant="outline"
                    >
                      Change
                    </Button>
                  }
                  address={shippingAddress}
                />
              ) : user ? (
                <CheckoutAddresses
                  description="Choose where the order should be delivered."
                  heading="Shipping address"
                  setAddress={setShippingAddress}
                />
              ) : (
                <CreateAddressModal
                  callback={(address) => {
                    setShippingAddress(address)
                  }}
                  disabled={!email || Boolean(emailEditable)}
                  skipSubmission={true}
                />
              )}
            </div>
          )}
        </Step>

        <Step done={false} number={3} title="Payment">
          <div className="flex flex-col gap-5">
            <div
              aria-checked="true"
              className="flex items-start gap-4 rounded-md border border-cocoa bg-ivory p-5"
              role="radio"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-cocoa">
                <span className="size-2.5 rounded-full bg-cocoa" />
              </span>
              <div className="grow">
                <p className="flex items-center gap-2 font-medium text-cocoa">
                  <Banknote className="size-[1.15rem] text-rose-deep" strokeWidth={1.5} />
                  Cash on delivery
                </p>
                <p className="mt-1 text-[0.9375rem] text-taupe">
                  Pay in cash when your order reaches you. Nothing is charged now.
                </p>
              </div>
            </div>

            {deliveryPhoneMissing ? (
              <Message error="Add a phone number to the delivery address so the courier can reach you." />
            ) : null}

            {error ? <Message error={error} /> : null}

            <p className="text-[0.9375rem] text-taupe">
              {canGoToPayment
                ? 'Check your details, then place your order. We will email you a confirmation.'
                : 'Add your contact details and address first.'}
            </p>

            <Button
              className="w-full sm:w-auto sm:self-start"
              disabled={!canGoToPayment || deliveryPhoneMissing || cartIsEmpty}
              loading={isPlacingOrder}
              onClick={(e) => {
                e.preventDefault()
                void placeOrder()
              }}
              size="lg"
            >
              {isPlacingOrder ? null : <Lock className="size-4" strokeWidth={1.75} />}
              {isPlacingOrder ? (
                'Placing your order…'
              ) : (
                <>
                  Place order · <Price amount={cart.subtotal || 0} as="span" />
                </>
              )}
            </Button>
          </div>
        </Step>
      </div>

      <aside className="order-first lg:order-none lg:col-span-5">
        <div className="rounded-md border border-line bg-card p-6 lg:sticky lg:top-32">
          <h2 className="mb-5 font-display text-2xl text-cocoa">Order summary</h2>
          <ul className="flex max-h-[24rem] flex-col divide-y divide-line overflow-y-auto">
            {cart?.items?.map((item, index) => {
              if (typeof item.product === 'object' && item.product) {
                const {
                  product,
                  product: { meta, title, gallery },
                  quantity,
                  variant,
                } = item

                if (!quantity) return null

                let image = gallery?.[0]?.image || meta?.image
                let price = product?.priceInINR

                const isVariant = Boolean(variant) && typeof variant === 'object'

                if (isVariant) {
                  price = variant?.priceInINR

                  const imageVariant = product.gallery?.find(
                    (galleryItem: NonNullable<Product['gallery']>[number]) => {
                      if (!galleryItem.variantOption) return false
                      const variantOptionID =
                        typeof galleryItem.variantOption === 'object'
                          ? galleryItem.variantOption.id
                          : galleryItem.variantOption

                      return variant?.options?.some(
                        (option: VariantOption | DefaultDocumentIDType) => {
                          if (typeof option === 'object') return option.id === variantOptionID
                          return option === variantOptionID
                        },
                      )
                    },
                  )

                  if (imageVariant && typeof imageVariant.image !== 'string') {
                    image = imageVariant.image
                  }
                }

                const optionLabel =
                  variant && typeof variant === 'object'
                    ? variant.options
                        ?.map((option: VariantOption | DefaultDocumentIDType) =>
                          typeof option === 'object' ? option.label : null,
                        )
                        .filter(Boolean)
                        .join(', ')
                    : null

                return (
                  <li className="flex items-center gap-4 py-4 first:pt-0" key={index}>
                    <div className="relative h-[4.5rem] w-14 shrink-0 overflow-hidden rounded-[3px] bg-petal">
                      {image && typeof image !== 'string' && (
                        <Media fill imgClassName="object-cover" resource={image} size="56px" />
                      )}
                      <span className="tabular absolute -right-0 -top-0 flex size-5 items-center justify-center rounded-bl-md bg-cocoa text-[0.6875rem] text-ivory">
                        {quantity}
                      </span>
                    </div>
                    <div className="min-w-0 grow">
                      <p className="truncate font-display text-[1.0625rem]">{title}</p>
                      {optionLabel ? <p className="text-sm text-taupe">{optionLabel}</p> : null}
                    </div>
                    {typeof price === 'number' && (
                      <Price amount={price * quantity} className="shrink-0 text-[0.9375rem]" />
                    )}
                  </li>
                )
              }
              return null
            })}
          </ul>

          <dl className="mt-5 flex flex-col gap-3 border-t border-line pt-5 text-[0.9375rem]">
            <div className="flex justify-between">
              <dt className="text-taupe">Subtotal</dt>
              <dd>
                <Price amount={cart.subtotal || 0} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-taupe">Payment</dt>
              <dd className="text-taupe">Cash on delivery</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
              <dt className="font-medium">To pay on delivery</dt>
              <dd>
                <Price amount={cart.subtotal || 0} className="font-display text-3xl" />
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  )
}

function Step({
  number,
  title,
  done,
  children,
}: {
  number: number
  title: string
  done: boolean
  children: React.ReactNode
}) {
  return (
    <section className="rounded-md border border-line bg-card p-6 md:p-7">
      <h2 className="mb-5 flex items-center gap-3 font-display text-2xl text-cocoa">
        <span
          className={
            done
              ? 'flex size-7 items-center justify-center rounded-full bg-cocoa text-ivory'
              : 'flex size-7 items-center justify-center rounded-full border border-cocoa/30 font-sans text-sm text-cocoa'
          }
        >
          {done ? <Check className="size-4" strokeWidth={2} /> : number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}
