<?php
require dirname(__DIR__).'/vendor/autoload.php';
use App\Modules\Product\Entity\Product\Product;
$p=Product::create('fixture','Fixture','1',100,'/fixture.png','60 капсул','Description');
$p->setRegulatoryInformation('Дополнительный источник витамина C.','СГР fixture; reviewed 2026-10-11');
if($p->officialPurpose!=='Дополнительный источник витамина C.')throw new RuntimeException('Independent regulatory fields');
echo "product-regulatory: all assertions passed\n";
