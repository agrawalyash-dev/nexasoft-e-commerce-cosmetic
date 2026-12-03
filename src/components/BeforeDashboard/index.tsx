import { brand } from '@/brand'
import { Banner } from '@payloadcms/ui'
import React from 'react'

import './index.scss'

const baseClass = 'before-dashboard'

export const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>Welcome to the {brand.name} dashboard</h4>
      </Banner>
      Quick guide:
      <ul className={`${baseClass}__instructions`}>
        <li>
          {'Menus: edit the main menu in '}
          <a href="/admin/globals/header">Header</a>
          {' and the "Customer care" links in '}
          <a href="/admin/globals/footer">Footer</a>
          {'. Changes show on the website as soon as you save.'}
        </li>
        <li>
          {'Blog: write and publish articles in '}
          <a href="/admin/collections/posts">Blog posts</a>
          {'. They appear at '}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/blog">/blog</a>
          {' and the newest three on the home page.'}
        </li>
        <li>
          {
            'Payments are cash on delivery only. New orders arrive as "Processing". Set them to "Shipped" (with courier and tracking) and then "Completed" once delivered and paid. The customer is emailed at every step.'
          }
        </li>
        <li>
          {
            'Emails are sent through Resend. Set RESEND_API_KEY, EMAIL_FROM_ADDRESS, EMAIL_FROM_NAME and, optionally, ORDER_NOTIFICATION_EMAIL for new-order alerts.'
          }
        </li>
      </ul>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/">Visit your website</a>
    </div>
  )
}
