import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  /** Catalogue product id, e.g. 'r1'. Must belong to the ordered shop. */
  @IsString()
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;

  /** Variation label exactly as listed on the product, e.g. 'Large'. */
  @IsOptional()
  @IsString()
  variationLabel?: string;
}

export class CreateOrderDto {
  @IsString()
  shopId: string;

  @IsOptional()
  @IsString()
  customerSerial?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  customerName?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  /**
   * Client-computed total in taka. The server recomputes the total from
   * catalogue prices and rejects the order if they differ.
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  total?: number;

  /** Requested pickup delay in minutes (grocery pickup: 10, 30 or 60). */
  @IsOptional()
  @IsInt()
  @IsIn([10, 30, 60])
  pickupMinutes?: number;
}
