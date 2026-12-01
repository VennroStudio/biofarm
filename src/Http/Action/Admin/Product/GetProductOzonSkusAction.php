<?php

declare(strict_types=1);

namespace App\Http\Action\Admin\Product;

use App\Components\Http\Response\JsonDataResponse;
use App\Components\Http\Response\JsonResponse;
use App\Components\Router\Route;
use Doctrine\DBAL\Connection;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;

final readonly class GetProductOzonSkusAction implements RequestHandlerInterface
{
    public function __construct(private Connection $db) {}

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $row = $this->db->fetchAssociative(
            'SELECT l.product_id, l.sku, l.fbo_sku, l.fbs_sku FROM products p
             LEFT JOIN ozon_catalog_products l ON l.product_id = p.id WHERE p.id = ? AND p.deleted_at IS NULL',
            [Route::getArgumentToInt($request, 'id')],
        );
        if ($row === false) {
            return new JsonResponse(['error' => 'Товар не найден.'], 404);
        }
        return new JsonDataResponse([
            'ozon_linked' => $row['product_id'] !== null,
            'ozon_sku' => (string)($row['sku'] ?? ''),
            'fbo_sku' => (string)($row['fbo_sku'] ?? ''),
            'fbs_sku' => (string)($row['fbs_sku'] ?? ''),
        ]);
    }
}
