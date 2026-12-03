import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from '../common/types';
import { ShopsService } from '../shops/shops.service';

/**
 * Product lookups. The ShopsService owns the product data (single source of
 * truth, so stock decrements made by the OrdersService are visible here and
 * in GET /api/shops/:id/products); this service is the cross-shop index.
 */
@Injectable()
export class ProductsService {
  constructor(private readonly shopsService: ShopsService) {}

  findOne(id: string): Product & { shopId: string; shopName: string } {
    for (const shop of this.shopsService.findAllDetailed()) {
      const product = shop.products.find((p) => p.id === id);
      if (product) {
        return { ...product, shopId: shop.id, shopName: shop.name };
      }
    }
    throw new NotFoundException(`Product '${id}' not found`);
  }

  findByShop(shopId: string): Product[] {
    return this.shopsService.findProducts(shopId);
  }
}
