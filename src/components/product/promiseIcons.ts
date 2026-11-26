import {
  Banknote,
  Leaf,
  type LucideIcon,
  Rabbit,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react'

/** Icons for the store promises listed in src/brand.ts */
export const promiseIcons: Record<string, LucideIcon> = {
  truck: Truck,
  cash: Banknote,
  returns: RotateCcw,
  'cruelty-free': Rabbit,
  secure: ShieldCheck,
  leaf: Leaf,
}
