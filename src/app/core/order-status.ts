import { OrderStatus } from './models';

export const ORDER_STATUSES: OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export const FULFILMENT_STEPS: OrderStatus[] = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export const FULL_STEPS: OrderStatus[] = [...FULFILMENT_STEPS];

export function statusLabel(status: OrderStatus): string {
  switch (status) {
    case 'PLACED':
      return 'Placed';
    case 'CONFIRMED':
      return 'Confirmed';
    case 'SHIPPED':
      return 'Shipped';
    case 'DELIVERED':
      return 'Delivered';
    case 'CANCELLED':
      return 'Cancelled';
  }
}

export function statusTone(status: OrderStatus): string {
  switch (status) {
    case 'PLACED':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'CONFIRMED':
      return 'bg-sky-50 text-sky-700 ring-sky-200';
    case 'SHIPPED':
      return 'bg-violet-50 text-violet-700 ring-violet-200';
    case 'DELIVERED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-700 ring-rose-200';
  }
}

export function statusDot(status: OrderStatus): string {
  switch (status) {
    case 'PLACED':
      return 'bg-amber-500';
    case 'CONFIRMED':
      return 'bg-sky-500';
    case 'SHIPPED':
      return 'bg-violet-500';
    case 'DELIVERED':
      return 'bg-emerald-500';
    case 'CANCELLED':
      return 'bg-rose-500';
  }
}
