import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class ClaimReferralDto {
  /**
   * Referral identifier, any of:
   * - short referral code, e.g. 'AR1733'
   * - referrer's mobile number, e.g. '01712-345678'
   * - full referral link, e.g. 'https://storehub.example/r/AR1733'
   */
  @IsString()
  @MaxLength(200)
  code: string;

  @IsString()
  shopId: string;

  @IsString()
  customerSerial: string;

  /** Total of the referred order in taka; drives percentage bonuses. */
  @IsOptional()
  @IsInt()
  @Min(0)
  orderTotal?: number;

  @IsOptional()
  @IsString()
  orderId?: string;
}
