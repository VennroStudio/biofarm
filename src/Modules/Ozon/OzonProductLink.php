<?php

declare(strict_types=1);

namespace App\Modules\Ozon;

use App\Components\Exception\DomainExceptionModule;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;

final readonly class OzonProductLink
{
    public function __construct(
        private Connection $db,
        private OzonConnection $connection,
        private OzonApi $api,
        private OzonCatalogSource $source,
        private OzonCatalogWriter $writer,
    ) {}

    /** Resolve the seller's item before opening the product save transaction. */
    public function resolve(?string $sku): ?array
    {
        if ($sku === null) {
            return null;
        }
        try {
            $token = $this->connection->token();
            try {
                return $this->lookup($token, $sku);
            } catch (OzonException $error) {
                if ($error->getCode() !== 401) {
                    throw $error;
                }
                return $this->lookup($this->connection->token($token), $sku);
            }
        } catch (OzonException $error) {
            throw new DomainExceptionModule('product', 'Не удалось проверить SKU в Ozon. ' . $error->getMessage(), 14, status: 422, previous: $error);
        }
    }

    private function lookup(string $token, string $sku): array
    {
        $response = $this->api->seller('/v3/product/info/list', $token, ['sku' => [$sku]]);
        $items = $response['items'] ?? [];
        $detail = $items[0] ?? [];
        $id = OzonProduct::positiveId($detail['id'] ?? null);
        if (!is_array($items) || count($items) !== 1 || $id === null || OzonProduct::positiveId($detail['sku'] ?? null) !== $sku || OzonProduct::withdrawn($detail)) {
            throw new DomainExceptionModule('product', 'В вашем Ozon Seller не найдена активная карточка с таким основным SKU.', 14, status: 422);
        }
        OzonProduct::stock($detail);
        $warehouses = $this->source->warehouses($token, [$id => $detail]);
        return ['id' => $id, 'sku' => $sku, 'detail' => $detail, 'warehouses' => $warehouses[$id] ?? []];
    }

    /** The caller owns the same transaction that saves the local card. */
    public function attach(int $productId, array $link): void
    {
        try {
            $this->db->insert('ozon_catalog_products', [
                'product_id' => $productId, 'ozon_id' => $link['id'], 'sku' => $link['sku'],
                'archived' => 0, 'stock' => 0,
            ]);
        } catch (UniqueConstraintViolationException $error) {
            throw new DomainExceptionModule('product', 'Товар уже связан с карточкой Ozon. Проверьте привязку в редакторе.', 14, status: 409, previous: $error);
        }
        $this->writer->updateStock($link['id'], $link['detail'], gmdate('Y-m-d H:i:s'), $link['warehouses']);
    }
}
