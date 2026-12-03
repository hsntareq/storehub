import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { RecordPaymentDto } from './dto/record-payment.dto';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  findAll() {
    return this.customersService.findAll();
  }

  @Get(':serial')
  findOne(@Param('serial') serial: string) {
    return this.customersService.ledger(serial);
  }

  @Post(':serial/payments')
  recordPayment(
    @Param('serial') serial: string,
    @Body() dto: RecordPaymentDto,
  ) {
    try {
      return this.customersService.recordPayment(
        serial,
        dto.amount,
        dto.method ?? null,
        dto.note ?? null,
      );
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }
  }
}
