import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Order, OrderLine, OrderStatus } from '../common/types';
import { CustomersService } from '../customers/customers.service';
import { ORDERS_SEED } from '../seed/orders.seed';
import { ShopsService } from '../shops/shops.service';
import { CreateOrderDto } from './dto/create-order.dto';

/** Allowed status transitions. Anything else is a 400. */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  waiting: ['packed', 'cancelled'],
  packed: ['ready', 'cancelled'],
  ready: ['collected', 'cancelled'],
  collected: [],
  cancelled: [],
};

@Injectable()
export class OrdersService {
  private readonly orders = new Map<string, Order>();

  constructor(
    private readonly shopsService: ShopsService,
    private readonly customersService: CustomersService,
  ) {
    for (const order of ORDERS_SEED) {
      this.orders.set(order.id, JSON.parse(JSON.stringify(order)));
    }
  }

  findAll(shopId?: string, customerSerial?: string): Order[] {
    return [...this.orders.values()].filter(
      (o) =>
        (!shopId || o.shopId === shopId) &&
        (!customerSerial || o.customerSerial === customerSerial),
    );
  }

  findOne(id: string): Order {
    const order = this.orders.get(id);
    if (!order) throw new NotFoundException(`Order '${id}' not found`);
    return order;
  }

  create(dto: CreateOrderDto): Order {
    const shop = this.shopsService.findOne(dto.shopId);

    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    // Validate every line against the catalogue and recompute the total
    // server-side; a client-supplied total that disagrees is rejected.
    const lines: OrderLine[] = [];
    let computedTotal = 0;
    for (const item of dto.items) {
      const product = shop.products.find((p) => p.id === item.productId);
      if (!product) {
        throw new BadRequestException(
          `Product '${item.productId}' does not belong to shop '${dto.shopId}'`,
        );
      }
      let unitPrice = product.price;
      if (item.variationLabel) {
        const variation = product.variations.find(
          (v) => v.label === item.variationLabel,
        );
        if (!variation) {
          throw new BadRequestException(
            `Variation '${item.variationLabel}' does not exist for product '${product.name}'`,
          );
        }
        unitPrice = variation.price;
        if (variation.stock < item.quantity) {
          throw new BadRequestException(
            `Only ${variation.stock} left of '${product.name} (${variation.label})'`,
          );
        }
      } else if (product.stock !== null && product.stock < item.quantity) {
        throw new BadRequestException(
          `Only ${product.stock} left of '${product.name}'`,
        );
      }
      computedTotal += unitPrice * item.quantity;
      lines.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        price: unitPrice,
        variationLabel: item.variationLabel ?? null,
      });
    }
    if (dto.total !== undefined && dto.total !== computedTotal) {
      throw new BadRequestException(
        `Total mismatch: client sent ৳${dto.total} but the catalogue total is ৳${computedTotal}`,
      );
    }

    if (dto.customerSerial) {
      // Unknown serials are rejected so orders always attach to a ledger.
      this.customersService.findOne(dto.customerSerial);
    }

    const orderNumber = this.shopsService.nextOrderNumber(dto.shopId);
    const queuePosition = this.liveQueueCount(dto.shopId) + 1;
    const order: Order = {
      id: orderNumber,
      shopId: dto.shopId,
      customerSerial: dto.customerSerial ?? null,
      customerName:
        dto.customerName ??
        (dto.customerSerial
          ? this.customersService.findOne(dto.customerSerial).name
          : null),
      items: lines,
      total: computedTotal,
      status: 'waiting',
      queuePosition,
      pickupMinutes: dto.pickupMinutes ?? null,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(order.id, order);

    for (const item of dto.items) {
      this.shopsService.decrementStock(
        item.productId,
        item.quantity,
        item.variationLabel ?? null,
      );
    }
    if (dto.customerSerial) {
      this.customersService.applyOrder(dto.customerSerial, computedTotal);
    }
    return order;
  }

  updateStatus(id: string, status: OrderStatus): Order {
    const order = this.findOne(id);
    const allowed = ALLOWED_TRANSITIONS[order.status];
    if (!allowed.includes(status)) {
      throw new BadRequestException(
        `Cannot move order ${id} from '${order.status}' to '${status}'`,
      );
    }
    order.status = status;
    if (status === 'collected' || status === 'cancelled') {
      order.queuePosition = null;
    }
    return order;
  }

  private liveQueueCount(shopId: string): number {
    return [...this.orders.values()].filter(
      (o) =>
        o.shopId === shopId &&
        o.status !== 'collected' &&
        o.status !== 'cancelled',
    ).length;
  }
}
