import { Bike, ReceiptText, type LucideIcon } from 'lucide-react';

/** A person's own pages. */
export const ACCOUNT_LINKS: { path: string; label: string; Icon: LucideIcon }[] = [
  { path: '/ride', label: 'account.ride', Icon: Bike },
  { path: '/rides', label: 'account.rides', Icon: ReceiptText },
];
