import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ClaimReferralDto } from './dto/claim-referral.dto';
import { ReferralsService } from './referrals.service';

@Controller('referrals')
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  /**
   * Validate a referral code, mobile number or full referral link.
   * Optional ?shopId= adds that shop's referral offer to the response.
   */
  @Get(':code')
  lookup(@Param('code') code: string, @Query('shopId') shopId?: string) {
    return this.referralsService.lookup(code, shopId);
  }

  @Post('claim')
  claim(@Body() dto: ClaimReferralDto) {
    return this.referralsService.claim(dto);
  }
}
