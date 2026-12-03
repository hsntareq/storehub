import { IsIn, IsString } from 'class-validator';
import { OrderStatus } from '../../common/types';

export class UpdateOrderStatusDto {
  @IsString()
  @IsIn(['waiting', 'packed', 'ready', 'collected', 'cancelled'])
  status: OrderStatus;
}
