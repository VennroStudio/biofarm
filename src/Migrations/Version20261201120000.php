<?php

declare(strict_types=1);

namespace App\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261201120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Track Ozon withdrawals, archive status and pending group replacements.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("ALTER TABLE products ADD ozon_sale_state VARCHAR(12) DEFAULT NULL, ADD ozon_was_active TINYINT(1) DEFAULT NULL");
        $this->addSql('ALTER TABLE product_groups ADD awaiting_main TINYINT(1) NOT NULL DEFAULT 0');
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException('Withdrawal and manual publication history would be lost.');
    }
}
