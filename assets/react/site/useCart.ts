import { useMemo, useSyncExternalStore } from 'react';
import { cartSnapshot, readCart } from './cart';

function subscribe(notify: () => void) {
  const events = ['biofarm-cart-updated', 'cartUpdated', 'storage', 'pageshow'];
  events.forEach(event => window.addEventListener(event, notify));
  return () => events.forEach(event => window.removeEventListener(event, notify));
}

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, cartSnapshot);
  return useMemo(() => readCart(snapshot), [snapshot]);
}
