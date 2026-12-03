import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Customer, ReferralClaim } from '../common/types';
import { CustomersService } from '../customers/customers.service';
import { ShopsService } from '../shops/shops.service';
import { ClaimReferralDto } from './dto/claim-referral.dto';

export interface ReferralLookup {
  valid: boolean;
  referrer: {
    serial: string;
    name: string;
    referralCode: string;
  } | null;
  /** The shop's referral offer, when a shopId was supplied. */
  offer: { type: 'pct' | 'fixed'; value: number; description: string } | null;
}

@Injectable()
export class ReferralsService {
  private readonly claims = new Map<string, ReferralClaim>();
  private claimSeq = 0;

  constructor(
    private readonly customersService: CustomersService,
    private readonly shopsService: ShopsService,
  ) {}

  /**
   * Resolve a referral identifier: short code (AR1733), mobile number, or a
   * full referral link containing the code. Returns valid:false when nothing
   * matches — never throws for an unknown code.
   */
  lookup(rawCode: string, shopId?: string): ReferralLookup {
    const referrer = this.resolveReferrer(rawCode);
    let offer: ReferralLookup['offer'] = null;
    if (shopId) {
      const shop = this.shopsService.findOne(shopId);
      const o = shop.referralOffer;
      offer = {
        type: o.t,
        value: o.v,
        description:
          o.t === 'pct'
            ? `Earn ${o.v}% of a friend's order as bonus`
            : `Earn ৳${o.v} bonus per friend`,
      };
    }
    if (!referrer) return { valid: false, referrer: null, offer };
    return {
      valid: true,
      referrer: {
        serial: referrer.serial,
        name: referrer.name,
        referralCode: referrer.referralCode,
      },
      offer,
    };
  }

  claim(dto: ClaimReferralDto): ReferralClaim {
    const referrer = this.resolveReferrer(dto.code);
    if (!referrer) {
      throw new BadRequestException(
        `Referral code '${dto.code}' does not match any customer`,
      );
    }
    if (referrer.serial === dto.customerSerial) {
      throw new BadRequestException('You cannot refer yourself');
    }
    // The referred customer must exist; the shop must exist.
    this.customersService.findOne(dto.customerSerial);
    const shop = this.shopsService.findOne(dto.shopId);

    const offer = shop.referralOffer;
    const bonus =
      offer.t === 'pct'
        ? Math.round(((dto.orderTotal ?? 0) * offer.v) / 100)
        : offer.v;

    this.claimSeq += 1;
    const claim: ReferralClaim = {
      id: `REF-${String(this.claimSeq).padStart(4, '0')}`,
      code: referrer.referralCode,
      referrerSerial: referrer.serial,
      referrerName: referrer.name,
      shopId: dto.shopId,
      customerSerial: dto.customerSerial,
      orderId: dto.orderId ?? null,
      orderTotal: dto.orderTotal ?? null,
      bonus,
      status: 'pending',
      claimedAt: new Date().toISOString(),
    };
    this.claims.set(claim.id, claim);
    this.customersService.creditReferralBonus(
      referrer.serial,
      shop.kind,
      bonus,
    );
    return claim;
  }

  private resolveReferrer(raw: string): Customer | undefined {
    const input = (raw || '').trim();
    if (!input) return undefined;
    // Full referral link: take the last path segment as the code.
    let code = input;
    const linkMatch = input.match(/\/([A-Za-z0-9]+)\/?(?:[?#].*)?$/);
    if (/^https?:\/\//i.test(input) && linkMatch) code = linkMatch[1];
    return (
      this.customersService.findByReferralCode(code) ??
      this.customersService.findByPhone(input)
    );
  }
}
