import { BrushCleaning } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { getStoredUser, getToken, request } from '../../site/api';
import { clearCart, type CartItem } from '../../site/cart';
import { Button } from '../../site/ui';
import { useCart } from '../../site/useCart';
import { CreateOfferButton } from './CreateOfferButton';

function subscribeAccount(notify: () => void) {
  const events = ['biofarm-account-updated', 'storage', 'pageshow'];
  events.forEach(event => window.addEventListener(event, notify));
  return () => events.forEach(event => window.removeEventListener(event, notify));
}

function accountSnapshot() {
  if (!getToken()) return null;
  const user = getStoredUser();
  return user ? `${user.id}:${user.isPartner}` : 'authenticated';
}

function PartnerToolbar({ cart }: { cart: CartItem[] }) {
  const [partner, setPartner] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void request<{ is_partner: boolean }>('/v1/users/me', { signal: controller.signal })
      .then(profile => { if (!controller.signal.aborted) setPartner(profile.is_partner === true); })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (!partner) return null;
  return <>
    <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))]" />
    <div role="group" aria-label="Действия с корзиной партнёра"
      className="partner-cart-toolbar fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-border bg-background p-1.5 shadow-lg">
      <CreateOfferButton cart={cart} />
      <Button size="icon" variant="outline" aria-label="Очистить корзину" title="Очистить корзину"
        onClick={() => { sessionStorage.removeItem('biofarm_checkout_order'); clearCart(); }}>
        <BrushCleaning className="h-5 w-5" aria-hidden="true" />
      </Button>
    </div>
  </>;
}

function PartnerCartActions() {
  const cart = useCart();
  const account = useSyncExternalStore(subscribeAccount, accountSnapshot);
  return cart.length && account ? <PartnerToolbar key={account} cart={cart} /> : null;
}

export function mountPartnerCartActions() {
  const root = document.querySelector('[data-react-island="partner-cart-actions"]');
  if (root) createRoot(root).render(<PartnerCartActions />);
}
