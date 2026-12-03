import { Injectable, NotFoundException } from '@nestjs/common';
import { Customer, Payment } from '../common/types';
import { CUSTOMERS_SEED } from '../seed/customers.seed';

export interface CustomerLedger extends Customer {
  totalPaid: number;
  referralBonusTotal: number;
}

@Injectable()
export class CustomersService {
  private readonly customers = new Map<string, Customer>();

  constructor() {
    for (const customer of CUSTOMERS_SEED) {
      this.customers.set(customer.serial, JSON.parse(JSON.stringify(customer)));
    }
  }

  findAll(): Customer[] {
    return [...this.customers.values()];
  }

  findOne(serial: string): Customer {
    const customer = this.customers.get(serial);
    if (!customer) {
      throw new NotFoundException(`Customer '${serial}' not found`);
    }
    return customer;
  }

  findByEmail(email: string): Customer | undefined {
    return [...this.customers.values()].find((c) => c.email === email);
  }

  findByPhone(phone: string): Customer | undefined {
    const digits = phone.replace(/\D/g, '');
    return [...this.customers.values()].find(
      (c) => c.phone && c.phone.replace(/\D/g, '') === digits,
    );
  }

  findByReferralCode(code: string): Customer | undefined {
    const normalized = code.trim().toUpperCase();
    return [...this.customers.values()].find(
      (c) => c.referralCode.toUpperCase() === normalized,
    );
  }

  /** Ledger view: totals, outstanding due and earned referral bonus. */
  ledger(serial: string): CustomerLedger {
    const c = this.findOne(serial);
    const referralBonusTotal = Object.values(c.referralBonus).reduce(
      (sum, b) => sum + b.earned + b.pending,
      0,
    );
    return { ...c, totalPaid: c.totalSpent, referralBonusTotal };
  }

  /** Record a payment (including partial). Reduces the outstanding due. */
  recordPayment(
    serial: string,
    amount: number,
    method: string | null,
    note: string | null,
  ): { customer: Customer; payment: Payment } {
    const customer = this.findOne(serial);
    if (amount <= 0) {
      throw new Error('Payment amount must be greater than zero');
    }
    if (amount > customer.due) {
      throw new Error(
        `Payment of ৳${amount} exceeds outstanding due of ৳${customer.due}`,
      );
    }
    const payment: Payment = {
      id: `PAY-${Date.now()}`,
      amount,
      method,
      note,
      paidAt: new Date().toISOString(),
    };
    customer.payments = [...(customer.payments || []), payment];
    customer.due -= amount;
    customer.totalSpent += amount;
    return { customer, payment };
  }

  /** Apply a new order to the ledger: order count +1, amount added to due. */
  applyOrder(serial: string, total: number): void {
    const customer = this.customers.get(serial);
    if (!customer) return;
    customer.totalOrders += 1;
    customer.due += total;
  }

  /** Credit referral bonus (pending until the referred order is collected). */
  creditReferralBonus(
    serial: string,
    shopKind: string,
    bonus: number,
  ): void {
    const customer = this.customers.get(serial);
    if (!customer) return;
    const state = customer.referralBonus[shopKind] || {
      friends: 0,
      earned: 0,
      pending: 0,
    };
    state.friends += 1;
    state.pending += bonus;
    customer.referralBonus[shopKind] = state;
  }
}
