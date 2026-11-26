'use client'

import { Toaster } from 'sonner'

export const SonnerProvider = ({ children }: { children?: React.ReactNode }) => {
  return (
    <>
      {children}

      <Toaster
        position="bottom-center"
        theme="light"
        toastOptions={{
          classNames: {
            toast:
              '!rounded-xl !border !border-line !bg-card !text-cocoa !shadow-[0_12px_40px_rgba(43,32,28,0.14)] !font-sans !text-[0.9375rem] !gap-3 !px-4 !py-3.5',
            description: '!text-taupe',
            success: '[&_[data-icon]]:!text-[#4f7a4a]',
            error: '!border-[#e5b9b0] [&_[data-icon]]:!text-destructive',
            actionButton: '!rounded-full !bg-cocoa !text-ivory !px-3',
          },
        }}
      />
    </>
  )
}
