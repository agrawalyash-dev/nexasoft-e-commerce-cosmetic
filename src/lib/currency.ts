import type { CurrenciesConfig, Currency } from '@payloadcms/plugin-ecommerce/types'

/** Prices are stored in paise (₹1 = 100), like every Indian payment gateway expects. */
export const INR: Currency = {
  code: 'INR',
  decimals: 2,
  label: 'Indian Rupee',
  symbol: '₹',
}

export const currenciesConfig: CurrenciesConfig = {
  defaultCurrency: 'INR',
  supportedCurrencies: [INR],
}
