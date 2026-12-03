import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'StoreHub backend',
      version: '1.0.0',
      description:
        'Store ordering and management API — 20 demo shops, in-memory stores seeded from the v79 demo.',
      docs: {
        health: 'GET /health',
        shops: 'GET /api/shops',
        products: 'GET /api/products/:id',
        orders: 'GET /api/orders',
        customers: 'GET /api/customers',
        referrals: 'GET /api/referrals/:code',
        auth: 'GET /api/auth/status',
      },
    };
  }
}
