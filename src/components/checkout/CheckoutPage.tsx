'use client'

import { Media } from '@/components/Media'
import { Message } from '@/components/Message'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { Suspense, useCallback, useEffect, useState } from 'react'

import { CheckoutForm } from '@/components/forms/CheckoutForm'
import { useAddresses, useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { CheckoutAddresses } from '@/components/checkout/CheckoutAddresses'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import type { Address, Product, VariantOption } from '@/payload-types'
import type { DefaultDocumentIDType } from 'payload'
import { Checkbox } from '@/components/ui/checkbox'
import { AddressItem } from '@/components/addresses/AddressItem'
import { FormItem } from '@/components/forms/FormItem'
import { toast } from 'sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Check, CreditCard, Lock, ShoppingBag, UserRound } from 'lucide-react'

const apiKey = `${process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}`
const stripe = loadStripe(apiKey)

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth()
  const router = useRouter()
  const { cart } = useCart()
  const [error, setError] = useState<null | string>(null)
  /**
   * State to manage the email input for guest checkout.
   */
  const [email, setEmail] = useState('')
  const [emailEditable, setEmailEditable] = useState(true)
  const [paymentData, setPaymentData] = useState<null | Record<string, unknown>>(null)
  const { initiatePayment } = usePayments()
  const { addresses } = useAddresses()
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddress, setBillingAddress] = useState<Partial<Address>>()
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [isProcessingPayment, setProcessingPayment] = useState(false)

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

  const [isInitiating, setIsInitiating] = useState(false)

  const initiatePaymentIntent = useCallback(
    async (paymentID: string) => {
      setIsInitiating(true)
      try {
        const paymentData = (await initiatePayment(paymentID, {
          additionalData: {
            ...(email ? { customerEmail: email } : {}),
            billingAddress,
            shippingAddress: billingAddressSameAsShipping ? billingAddress : shippingAddress,
          },
        })) as Record<string, unknown>

        if (paymentData) {
          setPaymentData(paymentData)
        }
      } catch (error) {
        const errorData = error instanceof Error ? JSON.parse(error.message) : {}
        let errorMessage = 'An error occurred while initiating payment.'

        if (errorData?.cause?.code === 'OutOfStock') {
          errorMessage = 'One or more items in your cart are out of stock.'
        }

        setError(errorMessage)
        toast.error(errorMessage)
      } finally {
        setIsInitiating(false)
      }
    },
    [billingAddress, billingAddressSameAsShipping, shippingAddress],
  )

  if (!stripe) return null

  if (cartIsEmpty && isProcessingPayment) {
    return (
      <div className="flex w-full flex-col items-center justify-center py-24">
        <p className="mb-8 text-center font-display text-2xl">Confirming your payment…</p>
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
            Secure checkout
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
                  disabled={Boolean(paymentData)}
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
              disabled={Boolean(paymentData || (!user && (!email || Boolean(emailEditable))))}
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
                      disabled={Boolean(paymentData)}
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
          {!paymentData && (
            <div className="flex flex-col gap-4">
              <p className="text-[0.9375rem] text-taupe">
                {canGoToPayment
                  ? 'Your details are ready. Continue to choose how you want to pay.'
                  : 'Add your contact details and address first.'}
              </p>
              <Button
                className="self-start"
                disabled={!canGoToPayment}
                loading={isInitiating}
                onClick={(e) => {
                  e.preventDefault()
                  void initiatePaymentIntent('stripe')
                }}
                size="lg"
              >
                {isInitiating ? null : <CreditCard className="size-4" strokeWidth={1.75} />}
                {isInitiating ? 'Preparing payment…' : 'Continue to payment'}
              </Button>
            </div>
          )}

          {!paymentData?.['clientSecret'] && error && (
            <div>
              <Message error={error} />
              <Button
                onClick={(e) => {
                  e.preventDefault()
                  router.refresh()
                }}
                variant="outline"
              >
                Try again
              </Button>
            </div>
          )}

          <Suspense fallback={<React.Fragment />}>
            {/* @ts-ignore */}
            {paymentData && paymentData?.['clientSecret'] && (
              <div>
                {error && <Message error={error} />}
                <Elements
                  options={{
                    appearance: {
                      theme: 'stripe',
                      variables: {
                        borderRadius: '6px',
                        colorPrimary: '#2b201c',
                        colorBackground: '#fffdfb',
                        colorDanger: '#a63d32',
                        colorText: '#2b201c',
                        colorTextSecondary: '#75655d',
                        colorTextPlaceholder: '#9b8b83',
                        colorIcon: '#75655d',
                        fontFamily: 'Plus Jakarta Sans Variable, system-ui, sans-serif',
                        fontSizeBase: '16px',
                        fontWeightNormal: '400',
                        fontWeightBold: '600',
                        gridColumnSpacing: '16px',
                        gridRowSpacing: '16px',
                        spacingUnit: '4px',
                      },
                    },
                    clientSecret: paymentData['clientSecret'] as string,
                  }}
                  stripe={stripe}
                >
                  <div className="flex flex-col gap-4">
                    <CheckoutForm
                      billingAddress={billingAddress}
                      customerEmail={email}
                      setProcessingPayment={setProcessingPayment}
                    />
                    <Button
                      className="self-start"
                      onClick={() => setPaymentData(null)}
                      variant="ghost"
                    >
                      Cancel payment
                    </Button>
                  </div>
                </Elements>
              </div>
            )}
          </Suspense>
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
              <dt className="text-taupe">Shipping</dt>
              <dd className="text-taupe">Calculated at payment</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
              <dt className="font-medium">Total</dt>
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
