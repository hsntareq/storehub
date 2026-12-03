import { Injectable, NotFoundException } from '@nestjs/common';
import { Product, Shop } from '../common/types';
import { SHOPS_SEED } from '../seed/shops.seed';

export interface ShopSummary {
  id: string;
  name: string;
  type: string;
  rating: number;
  deliveryTime: string | null;
  location: string | null;
  open: boolean;
}

@Injectable()
export class ShopsService {
  private readonly shops = new Map<string, Shop>();

  constructor() {
    for (const shop of SHOPS_SEED) {
      // Deep copy so runtime stock changes never mutate the seed data.
      this.shops.set(shop.id, JSON.parse(JSON.stringify(shop)));
    }
  }

  findAll(): ShopSummary[] {
    return [...this.shops.values()].map((s) => this.toSummary(s));
  }

  /** Full shop records (with products), e.g. for the cross-shop product index. */
  findAllDetailed(): Shop[] {
    return [...this.shops.values()];
  }

  findOne(id: string): Shop {
    const shop = this.shops.get(id);
    if (!shop) throw new NotFoundException(`Shop '${id}' not found`);
    return shop;
  }

  findProducts(shopId: string): Product[] {
    return this.findOne(shopId).products;
  }

  /** Next order sequence for a shop, continuing from the demo's last number. */
  nextOrderNumber(shopId: string): string {
    const shop = this.findOne(shopId);
    const last = shop.lastOrderNo;
    const num = last ? parseInt(last.split('-')[1], 10) || 0 : 0;
    const next = `${shop.orderPrefix}-${num + 1}`;
    shop.lastOrderNo = next;
    return next;
  }

  /** Decrement stock for a product (and a variation, if one was ordered). */
  decrementStock(
    productId: string,
    quantity: number,
    variationLabel?: string | null,
  ): void {
    for (const shop of this.shops.values()) {
      const product = shop.products.find((p) => p.id === productId);
      if (!product) continue;
      if (variationLabel) {
        const variation = product.variations.find(
          (v) => v.label === variationLabel,
        );
        if (variation) variation.stock = Math.max(0, variation.stock - quantity);
      } else if (product.stock !== null) {
        product.stock = Math.max(0, product.stock - quantity);
      }
      return;
    }
  }

  private toSummary(s: Shop): ShopSummary {
    return {
      id: s.id,
      name: s.name,
      type: s.type,
      rating: s.rating,
      deliveryTime: s.deliveryTime,
      location: s.location,
      open: s.open,
    };
  }
}
