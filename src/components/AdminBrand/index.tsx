import { brand } from '@/brand'
import React from 'react'

/* eslint-disable @next/next/no-img-element */

/** Store logo on the admin login screen (replaces the default admin logo) */
export const AdminLogo: React.FC = () => (
  <img alt={brand.name} src="/logo.svg" style={{ display: 'block', height: 'auto', width: 220 }} />
)

/** Small mark in the admin navigation */
export const AdminIcon: React.FC = () => (
  <img alt={brand.name} src="/favicon.svg" style={{ display: 'block', height: 28, width: 28 }} />
)
