import { ClipboardList, SquarePlus, UtensilsCrossed } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Add dish', short: 'Add', icon: SquarePlus, end: true },
  { to: '/list', label: 'Menu', short: 'Menu', icon: UtensilsCrossed },
  { to: '/orders', label: 'Orders', short: 'Orders', icon: ClipboardList },
]
