<?php

declare(strict_types=1);

namespace App\Modules\Product\Command\Product\Update;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class UpdateProductCommand
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\GreaterThan(0)]
        public int $productId,
        #[Assert\NotBlank(message: 'validation.product_name_required')]
        public string $name,
        #[Assert\NotBlank(message: 'validation.product_category_required')]
        public string $categoryId,
        #[Assert\NotBlank(message: 'validation.product_price_required')]
        #[Assert\Positive(message: 'validation.product_price_positive')]
        public int $price,
        #[Assert\NotBlank(message: 'validation.product_image_required')]
        public string $image,
        #[Assert\NotBlank(message: 'validation.product_weight_required')]
        public string $weight,
        #[Assert\NotBlank(message: 'validation.product_description_required')]
        public string $description,
        #[Assert\NotBlank]
        #[Assert\GreaterThan(0)]
        public int $currentUserId,
        #[Assert\NotBlank]
        public int $currentUserRole,
        public ?string $slug = null,
        public ?string $h1 = null,
        public ?string $seoTitle = null,
        public ?string $seoDescription = null,
        public ?string $shortDescription = null,
        public ?int $oldPrice = null,
        public ?string $imageAlt = null,
        /** @var list<string>|null */
        public ?array $images = null,
        /** @var list<array{path?: string, alt?: string|null, title?: string|null, sortOrder?: int|null, sort_order?: int|null, isMain?: bool|null, is_main?: bool|null}>|null */
        public ?array $productImages = null,
        public ?string $badge = null,
        public ?string $sku = null,
        public ?string $gtin = null,
        public string $availability = 'in_stock',
        public ?string $ingredients = null,
        public ?string $usageText = null,
        public ?string $contraindications = null,
        public ?string $country = null,
        public ?string $shelfLife = null,
        public ?string $storageConditions = null,
        public ?string $badDisclaimer = null,
        public ?string $activeComponentsText = null,
        /** @var list<int>|null */
        public ?array $attributeValueIds = null,
        public ?int $productGroupId = null,
        /** @var list<int>|null */
        public ?array $relatedBlogPostIds = null,
        /** @var list<int>|null */
        public ?array $certificateIds = null,
        /** @var list<int>|null */
        public ?array $faqIds = null,
        /** @var list<string>|null */
        public ?array $features = null,
        public ?string $wbLink = null,
        public ?string $ozonLink = null,
        public ?string $officialPurpose = null,
        public ?string $regulatoryEvidence = null,
        public bool $isActive = true,
        public ?bool $isMainInGroup = null,
        public bool $updateProductGroup = true,
        public bool $updateOfficialPurpose = false,
        public bool $updateRegulatoryEvidence = false,
        #[Assert\Regex(pattern: '/^[1-9][0-9]{0,18}$/D', message: 'Укажите числовой SKU Ozon.')]
        public ?string $ozonSku = null,
        #[Assert\Choice(choices: ['unknown', 'bad', 'food', 'other'])]
        public ?string $legalStatus = null,
    ) {}
}
