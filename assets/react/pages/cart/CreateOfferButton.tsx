import { useState } from 'react';
import { QrCode } from 'lucide-react';
import { request } from '../../site/api';
import type { CartItem } from '../../site/cart';
import { Button } from '../../site/ui';
import { OfferLinkDialog } from '../profile/components/OfferLinkDialog';
import { PartnerDialog } from '../profile/components/PartnerDialog';

export function CreateOfferButton({ cart }: { cart: CartItem[] }) {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function createOffer() {
    if (busy) return;

    setBusy(true);
    setError('');
    try {
      const offer = await request<{ url: string }>('/v1/program/offers', {
        method: 'POST',
        body: {
          items: cart.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        },
      });
      setUrl(offer.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось создать ссылку. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button onClick={() => void createOffer()} disabled={busy} aria-busy={busy}>
        <QrCode className="h-4 w-4" aria-hidden="true" />
        {busy ? 'Создаём ссылку…' : 'Создать ссылку и QR-код'}
      </Button>
      {error && (
        <PartnerDialog title="Не удалось создать ссылку" onClose={() => setError('')}>
          <p role="alert" className="my-4 text-sm text-destructive">{error}</p>
          <Button onClick={() => void createOffer()}>Повторить</Button>
        </PartnerDialog>
      )}
      {url && <OfferLinkDialog url={url} onClose={() => setUrl('')} />}
    </>
  );
}
